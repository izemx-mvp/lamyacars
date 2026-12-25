/** Booking rules and price estimate. Pure functions: no DOM, no clock, no network. */
import { site, whatsappLink } from "@/config/site";
import {
  type Car,
  type Category,
  carName,
  categoryLabel,
  cheapestIn,
  findCar,
  formatPrice,
} from "@/lib/fleet";

export const places = [
  { id: "agence", label: "Agence, Bd Zerktouni", fee: 0 },
  { id: "adresse", label: "Votre adresse à Casablanca", fee: null },
  { id: "aeroport", label: "Aéroport Mohammed\u00a0V", fee: 199 },
  { id: "rabat", label: "Rabat", fee: 599 },
  { id: "marrakech", label: "Marrakech", fee: 799 },
  { id: "tanger", label: "Tanger et autres villes", fee: 999 },
] as const;

export type PlaceId = (typeof places)[number]["id"];

export const FEE_UNKNOWN = "à confirmer avec l'agence";
export const DISCLAIMER =
  "Tarif dégressif à la semaine et au mois. Prix final confirmé par l'agence.";

export function getPlace(id: PlaceId) {
  const place = places.find((item) => item.id === id);
  if (!place) throw new Error(`Unknown place: ${id}`);
  return place;
}

export const feeText = (fee: number | null) => (fee === null ? FEE_UNKNOWN : formatPrice(fee));

/** Local wall-clock time as "2026-12-24" and "10:00", without any time zone. */
export interface Moment {
  date: string;
  time: string;
}

/** Wall-clock minutes. Using UTC avoids an extra or missing hour when clocks change. */
export function toMinutes({ date, time }: Moment): number {
  const [year = NaN, month = NaN, day = NaN] = date.split("-").map(Number);
  const [hour = NaN, minute = NaN] = time.split(":").map(Number);
  return Date.UTC(year, month - 1, day, hour, minute) / 60_000;
}

/** Started 24-hour periods, one at least. */
export function countDays(start: Moment, end: Moment): number {
  return Math.max(1, Math.ceil((toMinutes(end) - toMinutes(start)) / (24 * 60)));
}

export const isSunday = (date: string) =>
  new Date(toMinutes({ date, time: "00:00" }) * 60_000).getUTCDay() === 0;

/** Why the agency cannot hand over a car at that moment, or null when it is open. */
export function agencyClosedReason(moment: Moment): string | null {
  if (isSunday(moment.date)) return "L'agence est fermée le dimanche.";
  const minutes = toMinutes(moment) - toMinutes({ date: moment.date, time: "00:00" });
  if (minutes < site.hours.open * 60 || minutes > site.hours.close * 60) {
    return `L'agence est ouverte de ${site.hours.text}.`;
  }
  return null;
}

/** A car slug, or "cat:suv" when only the category is chosen. */
export type Choice = string;
export const categoryChoice = (id: Category): Choice => `cat:${id}`;

export function resolveChoice(
  choice: Choice,
): { car: Car; category: null } | { car: Car; category: Category } | null {
  if (choice.startsWith("cat:")) {
    const category = choice.slice(4) as Category;
    return { car: cheapestIn(category), category };
  }
  const car = findCar(choice);
  return car ? { car, category: null } : null;
}

export interface Estimate {
  total: number;
  /** "Estimation : 1 699 DH" */
  headline: string;
  /** "5 jours × 300 DH + 199 DH de livraison" */
  detail: string;
}

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? "s" : ""}`;

export function estimate(input: {
  pricePerDay: number;
  days: number;
  place: PlaceId;
  /** True when the price is the cheapest of a category. */
  from?: boolean;
}): Estimate {
  const { fee } = getPlace(input.place);
  const total = input.pricePerDay * input.days + (fee ?? 0);
  const base = `${plural(input.days, "jour")} × ${formatPrice(input.pricePerDay)}`;
  let detail = base;
  if (fee === null) detail = `${base}, livraison ${FEE_UNKNOWN}`;
  else if (fee > 0) detail = `${base} + ${formatPrice(fee)} de livraison`;
  return {
    total,
    headline: `Estimation : ${input.from ? "à partir de " : ""}${formatPrice(total)}`,
    detail,
  };
}

export interface BookingInput {
  place: PlaceId;
  start: Moment;
  end: Moment;
  choice: Choice;
  name?: string;
  flight?: string;
}

export type BookingErrors = Partial<Record<"start" | "end" | "choice", string>>;

export function validateBooking(input: BookingInput, now: Moment): BookingErrors {
  const errors: BookingErrors = {};
  const start = toMinutes(input.start);
  const end = toMinutes(input.end);
  if (Number.isNaN(start)) errors.start = "Indiquez la date et l'heure de départ.";
  else if (start < toMinutes(now)) errors.start = "Cette date est déjà passée.";
  if (Number.isNaN(end)) errors.end = "Indiquez la date et l'heure de retour.";
  else if (end <= start) errors.end = "Le retour doit être après le départ.";
  if (!resolveChoice(input.choice)) errors.choice = "Choisissez une voiture ou une catégorie.";
  return errors;
}

/** The current time in Casablanca, whatever the visitor's own time zone. */
export function casablancaNow(clock: Date): Moment {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Casablanca",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(clock);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${get("hour")}:${get("minute")}`,
  };
}

export function formatMoment(moment: Moment): string {
  const day = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(toMinutes(moment) * 60_000));
  return `${day} à ${moment.time.replace(":", "h")}`;
}

/** "Renault Clio 5", or "Catégorie SUV". */
export function choiceLabel(choice: Choice): string {
  const resolved = resolveChoice(choice);
  if (!resolved) return "";
  return resolved.category
    ? `Catégorie ${categoryLabel(resolved.category)}`
    : carName(resolved.car);
}

const plain = (text: string) => text.replace(/\u00a0/g, " ");

export function bookingMessage(input: BookingInput): string {
  const resolved = resolveChoice(input.choice);
  if (!resolved) throw new Error("No car selected");
  const days = countDays(input.start, input.end);
  const price = estimate({
    pricePerDay: resolved.car.pricePerDay,
    days,
    place: input.place,
    from: resolved.category !== null,
  });
  const flight = input.place === "aeroport" ? input.flight?.trim() : "";
  const lines = [
    "Bonjour Lamyacars, je souhaite réserver une voiture.",
    "",
    `Voiture : ${choiceLabel(input.choice)}`,
    `Départ : ${formatMoment(input.start)}`,
    `Retour : ${formatMoment(input.end)}`,
    `Durée : ${plural(days, "jour")}`,
    `Lieu : ${getPlace(input.place).label}`,
    ...(flight ? [`Vol : ${flight}`] : []),
    "",
    price.headline,
    `(${price.detail})`,
    ...(input.name?.trim() ? ["", `Nom : ${input.name.trim()}`] : []),
  ];
  return plain(lines.join("\n"));
}

export const bookingLink = (input: BookingInput) => whatsappLink(bookingMessage(input));

/** Message of the chatbot, which knows a number of days but no dates. */
export function estimateMessage(choice: Choice, days: number, place: PlaceId): string {
  const resolved = resolveChoice(choice);
  if (!resolved) throw new Error("No car selected");
  const price = estimate({
    pricePerDay: resolved.car.pricePerDay,
    days,
    place,
    from: resolved.category !== null,
  });
  return plain(
    [
      "Bonjour Lamyacars, je souhaite réserver une voiture.",
      "",
      `Voiture : ${choiceLabel(choice)}`,
      `Durée : ${plural(days, "jour")}`,
      `Lieu : ${getPlace(place).label}`,
      "",
      price.headline,
      `(${price.detail})`,
      "",
      "Dates souhaitées : ",
    ].join("\n"),
  );
}
