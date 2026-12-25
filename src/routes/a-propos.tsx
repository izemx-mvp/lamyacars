import { createFileRoute, Link } from "@tanstack/react-router";

import { GroupPanels } from "@/components/content/GroupPanels";
import { Photo } from "@/components/content/Photo";
import { SectionHead } from "@/components/content/SectionHead";
import { AgencySection } from "@/components/home/HomeSections";
import { PageHero } from "@/components/layout/PageHero";
import { site } from "@/config/site";
import { categories, cheapest, fleet, formatPrice } from "@/lib/fleet";
import { brandNames } from "@/lib/groups";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/a-propos")({
  head: () =>
    pageHead(
      "À propos de l'agence",
      `Lamyacars est une agence de location de voitures à Casablanca, boulevard Zerktouni. ${fleet.length} voitures, de la citadine au luxe.`,
    ),
  component: About,
});

const principles = [
  [
    "Le prix d'abord",
    "Chaque voiture affiche son prix par jour. Les frais de livraison aussi. Vous pouvez calculer votre location avant de nous écrire.",
  ],
  [
    "La caution avant l'accord",
    "Vous connaissez le montant de la caution et de la franchise avant de confirmer, pas au moment de prendre les clés.",
  ],
  [
    "Une personne au bout du fil",
    "Votre demande arrive à l'agence, sur WhatsApp ou par téléphone. C'est elle qui vérifie la voiture et vous répond.",
  ],
  [
    "Présents pendant la route",
    "L'assistance répond 24h/24 pendant toute la durée de votre location.",
  ],
] as const;

function About() {
  const automatic = fleet.filter((car) => car.gearbox === "automatique").length;
  return (
    <>
      <PageHero
        title="L'agence du boulevard Zerktouni"
        photo="casablanca"
        position="62% 20%"
        facts={[
          ["Voitures à louer", fleet.length],
          ["Marques", brandNames.length],
          ["Boîtes automatiques", automatic],
          ["Prix par jour", `dès ${formatPrice(cheapest().pricePerDay)}`],
        ]}
      >
        <p>
          Lamyacars loue des voitures à Casablanca, depuis le Maarif. Des citadines pour la semaine,
          des SUV pour la route, et des voitures de luxe pour les grands jours.
        </p>
      </PageHero>

      <section aria-labelledby="principes" className="section">
        <div className="shell grid gap-12 lg:grid-cols-2 lg:gap-[7vw]">
          <div className="principle-photo">
            <Photo
              name="cote"
              alt="Fiat 500 bleue devant la mer"
              sizes="(min-width: 1024px) 44vw, 100vw"
              className="size-full object-cover"
            />
          </div>
          <div>
            <h2 id="principes" className="title-1">
              Tout se dit avant la signature
            </h2>
            <dl className="mt-10">
              {principles.map(([title, text]) => (
                <div key={title} className="border-t border-line py-6">
                  <dt className="title-3 font-bold [font-stretch:125%]">{title}</dt>
                  <dd className="mt-2 max-w-[56ch] text-slate">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section aria-labelledby="flotte" className="section bg-studio">
        <div className="shell">
          <SectionHead
            id="flotte"
            title={`${fleet.length} voitures, ${categories.length} catégories`}
          >
            <p>
              De la Kia Picanto au Range Rover Sport. Toutes se louent avec l'assurance tous risques
              et le kilométrage illimité.
            </p>
          </SectionHead>
          <GroupPanels />
          <h3 className="mt-14 font-semibold [font-stretch:100%]">Les marques de la flotte</h3>
          <ul className="brands">
            {brandNames.map((brand) => (
              <li key={brand}>
                <Link to="/nos-voitures/" search={{ marque: brand }}>
                  {brand}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <AgencySection title={`Nous trouver au ${site.address.district}`} />
    </>
  );
}
