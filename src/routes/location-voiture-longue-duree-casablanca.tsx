import { createFileRoute } from "@tanstack/react-router";
import { Briefcase, KeyRound, Plane } from "lucide-react";

import { MonthlyForm } from "@/components/booking/MonthlyForm";
import { Checks } from "@/components/content/Checks";
import { FaqList } from "@/components/content/FaqList";
import { FleetTabs } from "@/components/content/FleetTabs";
import { Photo } from "@/components/content/Photo";
import { SectionHead } from "@/components/content/SectionHead";
import { PageHero } from "@/components/layout/PageHero";
import { pickFaq } from "@/data/faq";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/location-voiture-longue-duree-casablanca")({
  head: () =>
    pageHead(
      "Location de voiture longue durée à Casablanca",
      "Location au mois à Casablanca pour les entreprises, les expatriés et les MRE. Tarif dégressif, assurance tous risques et kilométrage illimité. Devis sur WhatsApp.",
    ),
  component: LongTerm,
});

const profiles = [
  {
    icon: Briefcase,
    title: "Entreprises",
    text: "Une voiture pour un collaborateur, une mission ou un chantier de plusieurs semaines. Pour la durée dont vous avez besoin.",
  },
  {
    icon: KeyRound,
    title: "Expatriés",
    text: "Une voiture dès votre installation, le temps de vous organiser. Rien à acheter, rien à revendre au départ.",
  },
  {
    icon: Plane,
    title: "MRE",
    text: "La même voiture pour tout votre séjour au Maroc, livrée à l'aéroport ou dans votre ville si vous le souhaitez.",
  },
];

function LongTerm() {
  return (
    <>
      <PageHero
        title="Une voiture au mois, à Casablanca"
        photo="cote"
        position="50% 58%"
        aside={<MonthlyForm />}
        facts={[
          ["Tarif", "Dégressif"],
          ["Kilométrage", "Illimité"],
          ["Assistance", "24h/24"],
        ]}
      >
        <p>
          Plus vous gardez la voiture, plus le prix par jour baisse. Dites-nous laquelle et combien
          de mois, l'agence vous répond avec un prix.
        </p>
      </PageHero>

      <section aria-labelledby="profils" className="section">
        <div className="shell">
          <SectionHead id="profils" title="Pour ceux qui restent">
            <p>
              La location au mois évite un achat, pour une mission, une installation ou un long
              séjour.
            </p>
          </SectionHead>
          <ul className="grid gap-x-10 gap-y-10 md:grid-cols-3">
            {profiles.map(({ icon: Icon, title, text }) => (
              <li key={title} className="border-t border-asphalt pt-6">
                <Icon size={28} strokeWidth={1.5} className="text-blue-deep" aria-hidden="true" />
                <h3 className="title-3 mt-5">{title}</h3>
                <p className="mt-2 text-slate">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="mensuel" className="split split-light">
        <div className="split-photo">
          <Photo
            name="compactes"
            alt="Renault Clio rouge à un carrefour"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="size-full object-cover"
          />
        </div>
        <div className="split-text">
          <h2 id="mensuel" className="title-1">
            Un devis, et tout est dedans
          </h2>
          <p className="lead mt-5">
            Le tarif au mois garde ce que comprend la location à la journée.
          </p>
          <Checks
            items={[
              "L'assurance tous risques",
              "Le kilométrage illimité",
              "L'assistance 24h/24",
              "Le montant de la caution, donné avant de confirmer",
            ]}
          />
          <p className="mt-5 text-[16px] text-slate">
            Carburant, péages et conducteur additionnel restent à votre charge.
          </p>
        </div>
      </section>

      <section aria-labelledby="voitures-mois" className="section">
        <div className="shell">
          <SectionHead id="voitures-mois" title="Une voiture pour plusieurs mois">
            <p>Les prix affichés sont à la journée. Le tarif au mois se demande avec le devis.</p>
          </SectionHead>
          <FleetTabs />
        </div>
      </section>

      <section aria-labelledby="questions-mois" className="section bg-studio">
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-20">
          <h2 id="questions-mois" className="title-1">
            Avant de demander un devis
          </h2>
          <FaqList items={pickFaq("long", "included", "deposit", "cities", "cancellation")} />
        </div>
      </section>
    </>
  );
}
