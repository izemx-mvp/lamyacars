import { CheckCheck } from "lucide-react";

import { estimateMessage } from "@/lib/booking";
import { site } from "@/config/site";

const steps = [
  [
    "Vous choisissez",
    "Une voiture précise, ou une catégorie si vous hésitez encore. Le prix par jour est affiché.",
  ],
  [
    "Vous envoyez vos dates",
    "Le formulaire prépare le message WhatsApp pour vous : voiture, durée, lieu et prix estimé.",
  ],
  [
    "L'agence confirme",
    "Elle vérifie la voiture, puis vous donne le prix final et le montant de la caution. Rien ne vous engage avant.",
  ],
  [
    "Vous recevez la voiture",
    "À l'agence du boulevard Zerktouni, à votre adresse, à l'aéroport ou dans une autre ville.",
  ],
] as const;

const message = estimateMessage("location-nissan-qashqai-casablanca", 3, "aeroport")
  .replace(/\nDates souhaitées : $/, "")
  .trim();

/** The booking in four steps, next to the message the form really writes. */
export function Steps() {
  return (
    <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-[8vw]">
      <ol className="steps">
        {steps.map(([title, text], index) => (
          <li key={title}>
            <span className="step-number" aria-hidden="true">
              {index + 1}
            </span>
            <div>
              <h3 className="title-3">{title}</h3>
              <p className="mt-1.5 max-w-[52ch] text-slate">{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <figure className="message">
        <div className="message-head">
          <span className="message-avatar" aria-hidden="true">
            L
          </span>
          <span className="leading-tight">
            <strong className="block font-semibold">{site.name}</strong>
            <span className="price text-[14px] text-white/75">{site.phone.display}</span>
          </span>
        </div>
        <div className="message-body">
          <p className="message-bubble price">
            {message}
            <CheckCheck size={17} className="message-check" aria-hidden="true" />
          </p>
        </div>
        <figcaption>
          Exemple du message préparé par le formulaire. Vous le relisez avant l'envoi.
        </figcaption>
      </figure>
    </div>
  );
}
