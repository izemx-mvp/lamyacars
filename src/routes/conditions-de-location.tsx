import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Checks } from "@/components/content/Checks";
import { DeliveryTable, ExcessTiers } from "@/components/content/Tables";
import { PageHero } from "@/components/layout/PageHero";
import { site } from "@/config/site";
import { facts } from "@/data/faq";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/conditions-de-location")({
  head: () =>
    pageHead(
      "Conditions de location",
      "Âge, permis, documents, assurance, franchise, caution, livraison et annulation : les conditions de location de Lamyacars, en clair.",
    ),
  component: Conditions,
});

const sections: { id: string; title: string; content: ReactNode }[] = [
  {
    id: "conducteur",
    title: "Le conducteur",
    content: (
      <>
        <p>{facts.driver}</p>
        <p>
          Un deuxième conducteur est possible. Il n'est pas compris dans le prix : signalez-le dans
          votre demande.
        </p>
      </>
    ),
  },
  {
    id: "documents",
    title: "Les documents à présenter",
    content: (
      <Checks
        items={[
          "Votre permis de conduire",
          "Votre carte nationale (CIN) ou votre passeport",
          "Une carte bancaire, pour la préautorisation de la caution",
        ]}
      />
    ),
  },
  {
    id: "prix",
    title: "Le prix",
    content: (
      <>
        <p>
          Les prix du site sont des prix par jour. {facts.oneDay.replace("Oui, la", "La")} Le tarif
          est dégressif à la semaine et au mois.
        </p>
        <p>L'agence confirme toujours le prix final avant que vous vous engagiez.</p>
        <div className="mt-3 grid gap-x-12 gap-y-8 sm:grid-cols-2">
          <div>
            <h3 className="font-semibold text-asphalt [font-stretch:100%]">Compris</h3>
            <Checks items={site.included} />
          </div>
          <div>
            <h3 className="font-semibold text-asphalt [font-stretch:100%]">Non compris</h3>
            <Checks items={site.notIncluded} no />
          </div>
        </div>
      </>
    ),
  },
  {
    id: "franchise",
    title: "L'assurance et la franchise",
    content: (
      <>
        <p>
          L'assurance tous risques est comprise dans chaque location. La franchise est la part qui
          peut rester à votre charge en cas de dommage. Elle dépend de la voiture.
        </p>
        <ExcessTiers />
      </>
    ),
  },
  {
    id: "caution",
    title: "La caution",
    content: (
      <>
        <p>
          C'est une préautorisation sur votre carte bancaire. Son montant dépend de la voiture et
          vous est donné avant la confirmation.
        </p>
        <p>La location sans caution est réservée aux clients fidèles.</p>
      </>
    ),
  },
  {
    id: "livraison",
    title: "La livraison",
    content: (
      <>
        <p>
          Vous pouvez prendre la voiture à l'agence sans frais, ou la recevoir ailleurs. Pour
          l'aéroport, indiquez votre numéro de vol.
        </p>
        <DeliveryTable />
      </>
    ),
  },
  {
    id: "annulation",
    title: "Modifier ou annuler",
    content: <p>{facts.cancellation} Vous pouvez écrire sur WhatsApp ou appeler.</p>,
  },
  {
    id: "horaires",
    title: "Les horaires et l'assistance",
    content: <p>{facts.hours}</p>,
  },
];

function Conditions() {
  return (
    <>
      <PageHero
        title="Conditions de location"
        photo="habitacle"
        position="60% 45%"
        facts={[
          ["Âge minimum", `${site.driver.age} ans`],
          ["Permis", `${site.driver.licenceYears} ans au moins`],
          ["Durée minimum", "1 jour"],
          ["Kilométrage", "Illimité"],
        ]}
      >
        <p>Tout ce qu'il faut savoir avant de réserver, avec des mots simples et des montants.</p>
      </PageHero>
      <div className="shell conditions">
        <nav aria-label="Sommaire" className="toc">
          <ul>
            {sections.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`}>{title}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          {sections.map(({ id, title, content }) => (
            <section key={id} id={id} aria-labelledby={`${id}-titre`} className="condition">
              <h2 id={`${id}-titre`} className="title-2">
                {title}
              </h2>
              <div className="mt-5 grid gap-3 text-slate">{content}</div>
            </section>
          ))}
          <div className="flex flex-wrap gap-3 pt-4">
            <Link to="/nos-voitures/" className="btn btn-primary">
              Choisir une voiture
            </Link>
            <Link to="/contactez-lamyacars/" className="btn btn-line">
              Poser une question
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
