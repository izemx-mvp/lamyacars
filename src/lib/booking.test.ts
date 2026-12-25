// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  agencyClosedReason,
  bookingLink,
  bookingMessage,
  casablancaNow,
  countDays,
  estimate,
  type PlaceId,
  validateBooking,
} from "./booking";

const at = (date: string, time = "10:00") => ({ date, time });
const text = (value: string) => value.replace(/\u00a0/g, " ");
const clio = {
  place: "aeroport" as PlaceId,
  start: at("2027-01-04"),
  end: at("2027-01-09"),
  choice: "renault-clio5",
};

describe("countDays", () => {
  it("counts one day for a same-day rental", () => {
    expect(countDays(at("2027-01-04", "09:00"), at("2027-01-04", "17:00"))).toBe(1);
  });
  it("counts one day for exactly 24 hours and two for 25", () => {
    expect(countDays(at("2027-01-04"), at("2027-01-05"))).toBe(1);
    expect(countDays(at("2027-01-04"), at("2027-01-05", "11:00"))).toBe(2);
  });
  it("crosses months, years and leap days", () => {
    expect(countDays(at("2027-01-30"), at("2027-02-02"))).toBe(3);
    expect(countDays(at("2027-12-31"), at("2028-01-01"))).toBe(1);
    expect(countDays(at("2028-02-28"), at("2028-03-01"))).toBe(2);
  });
});

describe("estimate", () => {
  it.each<[PlaceId, number, string]>([
    ["agence", 1500, "5 jours × 300 DH"],
    ["adresse", 1500, "5 jours × 300 DH, livraison à confirmer avec l'agence"],
    ["aeroport", 1699, "5 jours × 300 DH + 199 DH de livraison"],
    ["rabat", 2099, "5 jours × 300 DH + 599 DH de livraison"],
    ["marrakech", 2299, "5 jours × 300 DH + 799 DH de livraison"],
    ["tanger", 2499, "5 jours × 300 DH + 999 DH de livraison"],
  ])("adds the delivery fee for %s", (place, total, detail) => {
    const result = estimate({ pricePerDay: 300, days: 5, place });
    expect(result.total).toBe(total);
    expect(text(result.detail)).toBe(detail);
  });
  it("writes the total, with 'à partir de' for a category", () => {
    const input = { pricePerDay: 300, days: 5, place: "aeroport" as PlaceId };
    expect(text(estimate(input).headline)).toBe("Estimation : 1 699 DH");
    expect(text(estimate({ ...input, from: true }).headline)).toBe(
      "Estimation : à partir de 1 699 DH",
    );
  });
});

describe("agency hours", () => {
  it("is closed on Sunday", () => {
    expect(agencyClosedReason(at("2027-01-03"))).toMatch(/dimanche/);
  });
  it("opens from 8h to 18h the other days", () => {
    expect(agencyClosedReason(at("2027-01-04", "07:30"))).toMatch(/8h–18h/);
    expect(agencyClosedReason(at("2027-01-04", "18:30"))).toMatch(/8h–18h/);
    expect(agencyClosedReason(at("2027-01-04", "08:00"))).toBeNull();
    expect(agencyClosedReason(at("2027-01-09", "18:00"))).toBeNull();
  });
});

describe("validateBooking", () => {
  const now = at("2027-01-01", "12:00");
  it("accepts a complete request", () => {
    expect(validateBooking(clio, now)).toEqual({});
  });
  it("refuses past dates, a return before the start, and missing fields", () => {
    expect(validateBooking({ ...clio, start: at("2026-12-31") }, now).start).toMatch(/passée/);
    expect(validateBooking({ ...clio, end: at("2027-01-03") }, now).end).toMatch(/après/);
    expect(
      Object.keys(validateBooking({ ...clio, start: at(""), end: at(""), choice: "" }, now)),
    ).toEqual(["start", "end", "choice"]);
  });
  it("reads the time in Casablanca", () => {
    expect(casablancaNow(new Date("2027-01-01T00:00:00Z")).date).toBe("2027-01-01");
  });
});

describe("bookingMessage", () => {
  it("contains the whole request", () => {
    const message = bookingMessage({ ...clio, name: "Sara", flight: "AT 751" });
    for (const part of [
      "Voiture : Renault Clio 5",
      "Départ : lundi 4 janvier 2027 à 10h00",
      "Retour : samedi 9 janvier 2027 à 10h00",
      "Durée : 5 jours",
      "Lieu : Aéroport Mohammed V",
      "Vol : AT 751",
      "Estimation : 1 699 DH",
      "Nom : Sara",
    ]) {
      expect(message).toContain(part);
    }
  });
  it("drops the flight number outside the airport", () => {
    expect(bookingMessage({ ...clio, place: "rabat", flight: "AT 751" })).not.toContain("Vol");
  });
  it("uses the cheapest car of a category", () => {
    const message = bookingMessage({ ...clio, choice: "cat:luxe", place: "agence" });
    expect(message).toContain("Voiture : Catégorie Luxe");
    expect(message).toContain("à partir de 6 000 DH");
  });
  it("opens the agency's WhatsApp", () => {
    const url = new URL(bookingLink(clio));
    expect(url.origin + url.pathname).toBe("https://wa.me/212631621621");
    expect(url.searchParams.get("text")).toBe(bookingMessage(clio));
  });
});
