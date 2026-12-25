import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";

import { AgencyDetails, AgencyMap } from "@/components/content/Agency";
import { FaqList } from "@/components/content/FaqList";
import { FleetTabs } from "@/components/content/FleetTabs";
import { GroupPanels } from "@/components/content/GroupPanels";
import { Photo } from "@/components/content/Photo";
import { PriceBuilder } from "@/components/content/PriceBuilder";
import { SectionHead } from "@/components/content/SectionHead";
import { Steps } from "@/components/content/Steps";
import { ExcessTiers } from "@/components/content/Tables";
import { homeFaq } from "@/data/faq";
import { getPlace, type PlaceId } from "@/lib/booking";
import { fleet, formatPrice } from "@/lib/fleet";

export function Families() {
  return (
    <section aria-labelledby="familles" className="section">
      <div className="shell">
        <SectionHead id="familles" title="Quelle voiture pour votre trajet ?">
          <p>
            {fleet.length} voitures en quatre familles. Ouvrez-en une pour voir les modèles, les
            places, la boîte et le prix par jour.
          </p>
        </SectionHead>
        <GroupPanels />
      </div>
    </section>
  );
}

export function Selection() {
  return (
    <section aria-labelledby="selection" className="section bg-studio">
      <div className="shell">
        <SectionHead id="selection" title="Dans la flotte en ce moment">
          <p>
            Trois exemples par famille. Assurance tous risques et kilométrage illimité sont déjà
            dans ces prix.
          </p>
        </SectionHead>
        <FleetTabs />
      </div>
    </section>
  );
}

export function Price() {
  return (
    <section aria-labelledby="prix" className="section">
      <div className="shell">
        <SectionHead id="prix" title="Votre prix, ligne par ligne">
          <p>
            Changez la voiture, la durée ou le lieu. Vous voyez ce que vous payez et ce qui est déjà
            compris, avant d'écrire à l'agence.
          </p>
        </SectionHead>
        <PriceBuilder />
      </div>
    </section>
  );
}

const stops: { id: PlaceId; label: string; text: string }[] = [
  { id: "agence", label: "À l'agence", text: "265 Bd Mohammed Zerktouni, au Maarif" },
  { id: "aeroport", label: "Aéroport Mohammed\u00a0V", text: "Avec votre numéro de vol" },
  { id: "rabat", label: "Rabat", text: "À l'adresse de votre choix" },
  { id: "marrakech", label: "Marrakech", text: "À l'adresse de votre choix" },
  { id: "tanger", label: "Tanger et autres villes", text: "À l'adresse de votre choix" },
];

export function Delivery() {
  return (
    <section aria-labelledby="livraison" className="delivery on-dark">
      <div className="delivery-photo">
        <Photo name="casablanca" alt="Vue sur Casablanca, la mosquée Hassan II et l'océan" />
      </div>
      <div className="shell delivery-text">
        <SectionHead id="livraison" title="Livrée là où vous êtes">
          <p>
            Un tarif fixe par ville, connu d'avance. Pour une adresse à Casablanca, l'agence vous
            confirme le prix selon le quartier.
          </p>
        </SectionHead>
        <ol className="route">
          {stops.map((stop, index) => (
            <li key={stop.id}>
              <span aria-hidden="true" className={index ? "" : "is-start"} />
              <p className="font-semibold">{stop.label}</p>
              <p className="price route-price">
                {index ? formatPrice(getPlace(stop.id).fee ?? 0) : "Sans frais"}
              </p>
              <p className="text-[15px] text-[#c3cad0]">{stop.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section aria-labelledby="etapes" className="section">
      <div className="shell">
        <SectionHead id="etapes" title="Réserver prend un message">
          <p>Pas de compte à créer, pas de paiement sur le site. Vous parlez à l'agence.</p>
        </SectionHead>
        <Steps />
      </div>
    </section>
  );
}

export function Guarantee() {
  return (
    <section aria-labelledby="caution" className="split on-dark">
      <div className="split-photo">
        <Photo
          name="habitacle"
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="size-full object-cover"
        />
      </div>
      <div className="split-text">
        <h2 id="caution" className="title-1">
          Caution et franchise, dites avant
        </h2>
        <div className="lead mt-5">
          <p>
            La caution est une préautorisation sur votre carte. L'agence vous en donne le montant
            avant la confirmation.
          </p>
        </div>
        <h3 className="mt-10 text-[17px] font-semibold [font-stretch:100%] [letter-spacing:0]">
          Votre franchise selon la voiture
        </h3>
        <ExcessTiers />
        <Link to="/conditions-de-location/" className="link mt-7 inline-flex min-h-11 items-center">
          Lire toutes les conditions
        </Link>
      </div>
    </section>
  );
}

const situations = [
  {
    to: "/location-voiture-aeroport-casablanca/",
    photo: "aeroport",
    alt: "L'aéroport Mohammed V de Casablanca",
    title: "Vous arrivez à l'aéroport",
    text: "Donnez votre numéro de vol : la voiture vous est remise à Mohammed\u00a0V.",
  },
  {
    to: "/location-voiture-longue-duree-casablanca/",
    photo: "cote",
    alt: "Fiat 500 bleue devant la mer",
    title: "Vous restez un mois ou plus",
    text: "Entreprises, expatriés et MRE : l'agence calcule un tarif au mois.",
  },
] as const;

export function Situations() {
  return (
    <section aria-labelledby="situations" className="section">
      <div className="shell">
        <SectionHead id="situations" title="Selon votre séjour" />
        <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2">
          {situations.map((item) => (
            <li key={item.to}>
              <Link to={item.to} className="story-link">
                <span className="story-photo">
                  <Photo name={item.photo} alt={item.alt} sizes="(min-width: 768px) 46vw, 92vw" />
                </span>
                <h3 className="title-2 mt-6">{item.title}</h3>
                <p className="mt-2 max-w-[48ch] text-slate">{item.text}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function AgencySection({ title = "Une vraie adresse, au Maarif" }: { title?: string }) {
  return (
    <section aria-labelledby="agence" className="section border-t border-line">
      <div className="shell">
        <SectionHead id="agence" title={title}>
          <p>Passez à l'agence, posez vos questions, repartez avec les clés.</p>
        </SectionHead>
        <div className="grid items-stretch gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16">
          <AgencyMap />
          <AgencyDetails />
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  return (
    <section aria-labelledby="faq" className="section bg-studio">
      <div className="shell grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-20">
        <div>
          <h2 id="faq" className="title-1">
            Vos questions, nos réponses
          </h2>
          <p className="lead mt-5">Il en manque une ? L'agence répond sur WhatsApp.</p>
          <Link to="/contactez-lamyacars/" className="btn btn-line mt-7">
            <MapPin size={18} aria-hidden="true" />
            Contacter l'agence
          </Link>
        </div>
        <FaqList items={homeFaq} />
      </div>
    </section>
  );
}
