import { BadgeCheck, Gauge, LifeBuoy, ShieldCheck } from "lucide-react";

export const commitments = [
  {
    icon: ShieldCheck,
    title: "Assurance tous risques",
    text: "Elle est comprise dans le prix par jour. La franchise est écrite noir sur blanc, par type de voiture.",
  },
  {
    icon: Gauge,
    title: "Kilométrage illimité",
    text: "Casablanca, Marrakech ou Tanger : la distance ne change pas votre prix.",
  },
  {
    icon: LifeBuoy,
    title: "Assistance 24h/24",
    text: "Une panne ou une question sur la route : l'assistance répond pendant toute la location.",
  },
  {
    icon: BadgeCheck,
    title: "Prix confirmé avant l'accord",
    text: "Vous connaissez le prix final et la caution avant de vous engager, jamais au comptoir.",
  },
];

/** What every rental includes, right under the story. */
export function Commitments() {
  return (
    <section aria-label="Compris dans chaque location" className="border-b border-line">
      <ul className="shell grid sm:grid-cols-2 xl:grid-cols-4">
        {commitments.map(({ icon: Icon, title, text }) => (
          <li key={title} className="commitment">
            <Icon size={30} strokeWidth={1.5} className="text-blue-deep" aria-hidden="true" />
            <h2 className="title-3 mt-5">{title}</h2>
            <p className="mt-2 text-[16px] text-slate">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
