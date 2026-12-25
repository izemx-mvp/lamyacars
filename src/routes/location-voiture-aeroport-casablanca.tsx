import { createFileRoute, Link } from "@tanstack/react-router";

import { BookingForm } from "@/components/booking/BookingForm";
import { Checks } from "@/components/content/Checks";
import { FaqList } from "@/components/content/FaqList";
import { FleetTabs } from "@/components/content/FleetTabs";
import { SectionHead } from "@/components/content/SectionHead";
import { DeliveryTable } from "@/components/content/Tables";
import { PageHero } from "@/components/layout/PageHero";
import { pickFaq } from "@/data/faq";
import { getPlace } from "@/lib/booking";
import { formatPrice } from "@/lib/fleet";
import { pageHead } from "@/lib/seo";

const fee = formatPrice(getPlace("aeroport").fee ?? 0);

export const Route = createFileRoute("/location-voiture-aeroport-casablanca")({
  head: () =>
    pageHead(
      "Location de voiture à l'aéroport de Casablanca",
      `Votre voiture livrée à l'aéroport Mohammed V pour ${fee}. Envoyez vos dates et votre numéro de vol sur WhatsApp.`,
    ),
  component: Airport,
});

const steps = [
  [
    "Avant le départ",
    "Envoyez vos dates, la voiture choisie et votre numéro de vol. L'agence confirme le prix final et le montant de la caution.",
  ],
  [
    "Le jour du vol",
    "Gardez avec vous votre permis, votre carte nationale ou votre passeport, et la carte bancaire de la caution.",
  ],
  [
    "À l'arrivée",
    "La voiture vous est remise à l'aéroport. Vous chargez les valises et vous partez.",
  ],
  [
    "Pendant le séjour",
    "L'assistance répond 24h/24. Le kilométrage est illimité, vous roulez sans compter.",
  ],
] as const;

function Airport() {
  return (
    <>
      <PageHero
        title="Votre voiture à l'aéroport Mohammed V"
        photo="aeroport"
        position="38% 62%"
        aside={<BookingForm title="Réserver à l'aéroport" place="aeroport" />}
        facts={[
          ["Livraison à l'aéroport", fee],
          ["Kilométrage", "Illimité"],
          ["Assurance", "Tous risques"],
        ]}
      >
        <p>
          Un seul tarif de livraison, quelle que soit la voiture. Donnez votre numéro de vol et vos
          horaires, l'agence s'organise avec vous.
        </p>
      </PageHero>

      <section aria-labelledby="arrivee" className="section">
        <div className="shell">
          <SectionHead id="arrivee" title="De l'avion à la route">
            <p>Tout se règle avant votre départ. Sur place, il reste à prendre les clés.</p>
          </SectionHead>
          <ol className="timeline">
            {steps.map(([title, text]) => (
              <li key={title}>
                <h3 className="title-3">{title}</h3>
                <p className="mt-2 text-slate">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="valise" className="section bg-studio">
        <div className="shell grid gap-14 lg:grid-cols-2 lg:gap-[7vw]">
          <div>
            <h2 id="valise" className="title-1">
              À garder en bagage cabine
            </h2>
            <Checks
              items={[
                "Votre permis de conduire, obtenu depuis 2 ans au moins",
                "Votre carte nationale (CIN) ou votre passeport",
                "La carte bancaire qui servira à la caution",
                "Le numéro de l'agence, enregistré dans WhatsApp",
              ]}
            />
            <Link
              to="/conditions-de-location/"
              className="link mt-6 inline-flex min-h-11 items-center"
            >
              Lire les conditions de location
            </Link>
          </div>
          <div>
            <h2 className="title-1">Ailleurs qu'à l'aéroport</h2>
            <div className="mt-6">
              <DeliveryTable />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="voitures-aeroport" className="section">
        <div className="shell">
          <SectionHead id="voitures-aeroport" title="Quelle voiture vous attend ?">
            <p>Toutes les voitures de la flotte peuvent être livrées à Mohammed V.</p>
          </SectionHead>
          <FleetTabs />
        </div>
      </section>

      <section aria-labelledby="questions-aeroport" className="section border-t border-line">
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-20">
          <h2 id="questions-aeroport" className="title-1">
            Avant de décoller
          </h2>
          <FaqList items={pickFaq("airport", "deposit", "oneDay", "automatic", "cancellation")} />
        </div>
      </section>
    </>
  );
}
