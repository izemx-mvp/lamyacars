import { ShieldCheck } from "lucide-react";
import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";

import {
  agencyClosedReason,
  bookingLink,
  type BookingErrors,
  type BookingInput,
  casablancaNow,
  categoryChoice,
  countDays,
  DISCLAIMER,
  estimate,
  type Moment,
  type PlaceId,
  places,
  resolveChoice,
  toMinutes,
  validateBooking,
} from "@/lib/booking";
import { DateInput } from "./DateInput";
import { carName, categories, cheapestIn, fleet, formatPrice } from "@/lib/fleet";

const times = Array.from({ length: 48 }, (_, i) => {
  const hour = String(Math.floor(i / 2)).padStart(2, "0");
  return `${hour}:${i % 2 ? "30" : "00"}`;
});

/** Grouped choices: whole categories first, then each car with its price. */
export function CarOptions({ empty }: { empty: string }) {
  return (
    <>
      <option value="">{empty}</option>
      <optgroup label="Une catégorie">
        {categories.map(({ id, label }) => (
          <option key={id} value={categoryChoice(id)}>
            {label}, dès {formatPrice(cheapestIn(id).pricePerDay)}
          </option>
        ))}
      </optgroup>
      {categories.map(({ id, plural }) => (
        <optgroup key={id} label={plural}>
          {fleet
            .filter((car) => car.category === id)
            .map((car) => (
              <option key={car.slug} value={car.slug}>
                {carName(car)}, {formatPrice(car.pricePerDay)}
              </option>
            ))}
        </optgroup>
      ))}
    </>
  );
}

function When({
  legend,
  name,
  value,
  min,
  error,
  onChange,
}: {
  legend: string;
  name: string;
  value: Moment;
  min: string;
  error: string | undefined;
  onChange: (value: Moment) => void;
}) {
  const id = useId();
  const described = error ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {};
  return (
    <div role="group" aria-label={legend} className="min-w-0">
      <div className="duo">
        <div className="field">
          <label htmlFor={`${id}-date`}>{legend}</label>
          <DateInput
            id={`${id}-date`}
            name={`${name}-date`}
            min={min || undefined}
            value={value.date}
            onValue={(date) => onChange({ ...value, date })}
            {...described}
          />
        </div>
        <div className="field">
          <label htmlFor={`${id}-time`}>Heure</label>
          <select
            id={`${id}-time`}
            name={`${name}-heure`}
            className="input"
            aria-label={`${legend}, heure`}
            value={value.time}
            onChange={(event) => onChange({ ...value, time: event.target.value })}
          >
            {times.map((time) => (
              <option key={time} value={time}>
                {time.replace(":", "h")}
              </option>
            ))}
          </select>
        </div>
      </div>
      {error && (
        <p id={`${id}-error`} className="field-error mt-1.5">
          {error}
        </p>
      )}
    </div>
  );
}

export function BookingForm({
  title = "Réserver votre voiture",
  car = "",
  place: initialPlace = "agence",
  intro,
}: {
  title?: string;
  car?: string;
  place?: PlaceId;
  intro?: ReactNode;
}) {
  const id = useId();
  const [place, setPlace] = useState<PlaceId>(initialPlace);
  const [start, setStart] = useState<Moment>({ date: "", time: "10:00" });
  const [end, setEnd] = useState<Moment>({ date: "", time: "10:00" });
  const [choice, setChoice] = useState(car);
  const [name, setName] = useState("");
  const [flight, setFlight] = useState("");
  const [submitted, setSubmitted] = useState(false);
  // Known in the browser only: the server's date could already be yesterday's.
  const [now, setNow] = useState<Moment | null>(null);

  useEffect(() => setNow(casablancaNow(new Date())), []);

  const input: BookingInput = { place, start, end, choice, name, flight };
  const all = now ? validateBooking(input, now) : {};
  // Empty fields are only reported after a first try. A wrong date is reported at once.
  const errors: BookingErrors = {};
  if (all.start && (submitted || start.date)) errors.start = all.start;
  if (all.end && (submitted || (end.date && start.date))) errors.end = all.end;
  if (all.choice && submitted) errors.choice = all.choice;

  const resolved = resolveChoice(choice);
  const datesReady = Boolean(start.date && end.date) && !all.start && !all.end;
  const price =
    resolved && datesReady
      ? estimate({
          pricePerDay: resolved.car.pricePerDay,
          days: countDays(start, end),
          place,
          from: resolved.category !== null,
        })
      : null;
  const closed =
    place === "agence" && !Number.isNaN(toMinutes(start)) ? agencyClosedReason(start) : null;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const current = casablancaNow(new Date());
    setNow(current);
    setSubmitted(true);
    if (Object.keys(validateBooking(input, current)).length) {
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    window.open(bookingLink(input), "_blank", "noopener,noreferrer");
  };

  return (
    <form
      id="reserver"
      noValidate
      onSubmit={submit}
      className="grid gap-3"
      aria-labelledby="reserver-titre"
    >
      <div>
        <h2 id="reserver-titre" tabIndex={-1} className="title-3 outline-none">
          {title}
        </h2>
        {intro && <p className="mt-1.5 text-slate">{intro}</p>}
      </div>

      <div className="field">
        <label htmlFor={`${id}-place`}>Lieu de départ</label>
        <select
          id={`${id}-place`}
          name="lieu"
          className="input"
          value={place}
          onChange={(event) => setPlace(event.target.value as PlaceId)}
        >
          {places.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
              {item.fee ? `, ${formatPrice(item.fee)}` : ""}
            </option>
          ))}
        </select>
      </div>

      <When
        legend="Départ"
        name="depart"
        value={start}
        min={now?.date ?? ""}
        error={errors.start}
        onChange={setStart}
      />
      {closed && (
        <div role="status" className="border-l-2 border-blue-deep pl-3 text-[15px]">
          <p>{closed} Nous pouvons vous livrer la voiture.</p>
          <button
            type="button"
            className="link min-h-11 text-left"
            onClick={() => setPlace("adresse")}
          >
            Choisir une livraison à Casablanca
          </button>
        </div>
      )}
      <When
        legend="Retour"
        name="retour"
        value={end}
        min={start.date || (now?.date ?? "")}
        error={errors.end}
        onChange={setEnd}
      />

      <div className="field">
        <label htmlFor={`${id}-car`}>Voiture</label>
        <select
          id={`${id}-car`}
          name="voiture"
          className="input"
          value={choice}
          aria-invalid={Boolean(errors.choice)}
          aria-describedby={errors.choice ? `${id}-car-error` : undefined}
          onChange={(event) => setChoice(event.target.value)}
        >
          <CarOptions empty="Choisir une voiture" />
        </select>
        {errors.choice && (
          <p id={`${id}-car-error`} className="field-error">
            {errors.choice}
          </p>
        )}
      </div>

      <div className={place === "aeroport" ? "grid grid-cols-2 gap-3" : "grid"}>
        <div className="field">
          <label htmlFor={`${id}-name`}>
            Nom <span className="font-normal text-slate">(facultatif)</span>
          </label>
          <input
            id={`${id}-name`}
            name="nom"
            autoComplete="name"
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        {place === "aeroport" && (
          <div className="field">
            <label htmlFor={`${id}-flight`}>Numéro de vol</label>
            <input
              id={`${id}-flight`}
              name="vol"
              autoComplete="off"
              className="input"
              value={flight}
              onChange={(event) => setFlight(event.target.value)}
            />
          </div>
        )}
      </div>

      <div aria-live="polite" className="border-t border-line pt-4">
        {price ? (
          <>
            <p className="price text-xl font-bold">{price.headline}</p>
            <p className="price text-[15px]">{price.detail}</p>
          </>
        ) : (
          <p className="text-[15px]">
            {resolved
              ? `${resolved.category ? "Dès" : "Prix :"} ${formatPrice(resolved.car.pricePerDay)} par jour. Ajoutez vos dates pour voir l'estimation.`
              : "Choisissez vos dates et une voiture pour voir l'estimation."}
          </p>
        )}
        <p className="mt-1 text-sm text-slate">{DISCLAIMER}</p>
      </div>

      <button type="submit" className="btn btn-primary w-full">
        Envoyer sur WhatsApp
      </button>
      <p className="form-note">
        <ShieldCheck size={18} aria-hidden="true" />
        Demande sans engagement : l'agence confirme d'abord la voiture, le prix et la caution.
      </p>
    </form>
  );
}
