import { Check, Minus, Plus } from "lucide-react";
import { useId, useState } from "react";

import { CarOptions } from "@/components/booking/BookingForm";
import { site, whatsappLink } from "@/config/site";
import {
  choiceLabel,
  estimate,
  estimateMessage,
  FEE_UNKNOWN,
  getPlace,
  type PlaceId,
  places,
  resolveChoice,
} from "@/lib/booking";
import { formatPrice } from "@/lib/fleet";

const MAX_DAYS = 30;

/** The price, line by line, before any message is sent. Everything is computed on the page. */
export function PriceBuilder({ initial = "location-nissan-qashqai-casablanca" }) {
  const id = useId();
  const [choice, setChoice] = useState(initial);
  const [days, setDays] = useState(3);
  const [place, setPlace] = useState<PlaceId>("aeroport");
  const resolved = resolveChoice(choice) ?? resolveChoice(initial)!;
  const { pricePerDay } = resolved.car;
  const { fee } = getPlace(place);
  const { total } = estimate({ pricePerDay, days, place });

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-[7vw]">
      <div className="grid gap-9">
        <div className="field">
          <label htmlFor={`${id}-car`}>Voiture</label>
          <select
            id={`${id}-car`}
            className="input"
            value={choice}
            onChange={(event) => event.target.value && setChoice(event.target.value)}
          >
            <CarOptions empty="Choisir une voiture" />
          </select>
        </div>

        <div className="field">
          <label htmlFor={`${id}-days`} className="flex items-baseline justify-between">
            Durée
            <span className="price text-[19px] font-bold">
              {days} jour{days > 1 ? "s" : ""}
            </span>
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="step-button"
              aria-label="Un jour de moins"
              disabled={days === 1}
              onClick={() => setDays(days - 1)}
            >
              <Minus size={18} aria-hidden="true" />
            </button>
            <input
              id={`${id}-days`}
              type="range"
              className="slider"
              min={1}
              max={MAX_DAYS}
              value={days}
              aria-valuetext={`${days} jours`}
              onChange={(event) => setDays(Number(event.target.value))}
            />
            <button
              type="button"
              className="step-button"
              aria-label="Un jour de plus"
              disabled={days === MAX_DAYS}
              onClick={() => setDays(days + 1)}
            >
              <Plus size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <fieldset>
          <legend className="field-label mb-3">Où prenez-vous la voiture ?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {places.map((item) => (
              <label key={item.id} className="choice">
                <input
                  type="radio"
                  name={`${id}-place`}
                  className="sr-only"
                  checked={place === item.id}
                  onChange={() => setPlace(item.id)}
                />
                <span>{item.label}</span>
                <span className="price ml-auto shrink-0 text-[15px]">
                  {item.fee === null ? "à confirmer" : item.fee ? formatPrice(item.fee) : "0 DH"}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="receipt">
        <div className="receipt-head">
          <img src="/brand/lamyacars-logo-white.webp" alt="" width={142} height={50} />
          <span>Estimation</span>
        </div>
        <dl className="receipt-lines" aria-live="polite">
          <div>
            <dt>
              <strong className="block">{choiceLabel(choice)}</strong>
              <span className="price text-[15px] text-slate">
                {days} × {formatPrice(pricePerDay)}
              </span>
            </dt>
            <dd className="price">{formatPrice(days * pricePerDay)}</dd>
          </div>
          <div>
            <dt>{place === "agence" ? "Départ de l'agence" : "Livraison"}</dt>
            <dd className="price">{fee === null ? "à confirmer" : formatPrice(fee)}</dd>
          </div>
          {site.included.map((item) => (
            <div key={item}>
              <dt>{item}</dt>
              <dd className="flex items-center gap-1.5 text-blue-deep">
                <Check size={17} aria-hidden="true" />
                compris
              </dd>
            </div>
          ))}
          <div className="receipt-total">
            <dt>{resolved.category ? "À partir de" : "Total estimé"}</dt>
            <dd className="price">{formatPrice(total)}</dd>
          </div>
        </dl>
        <p className="px-6 text-[15px] text-slate sm:px-8">
          {days >= 7
            ? "À partir d'une semaine, le tarif est dégressif : l'agence vous donne un prix plus bas que ce total."
            : `Carburant et péages à votre charge.${fee === null ? ` Livraison ${FEE_UNKNOWN}.` : ""} L'agence confirme le prix final.`}
        </p>
        <div className="p-6 sm:p-8 sm:pt-6">
          <a
            className="btn btn-primary w-full"
            href={whatsappLink(estimateMessage(choice, days, place))}
            target="_blank"
            rel="noopener noreferrer"
          >
            Demander ce prix sur WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
