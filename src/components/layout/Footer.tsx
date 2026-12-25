import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { site, whatsappLink } from "@/config/site";
import { groups, groupSearch } from "@/lib/groups";
import { ClosingCta } from "./ClosingCta";
import { Logo } from "./Header";
import { navigation } from "./nav";

const external = { target: "_blank", rel: "noopener noreferrer" } as const;
const row =
  "inline-flex min-h-10 items-center text-[16px] text-[#c3cad0] hover:text-white hover:underline underline-offset-4";

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="text-[16px] font-semibold [font-stretch:100%]">{title}</h2>
      <ul className="mt-3">{children}</ul>
    </div>
  );
}

export function Footer() {
  return (
    <>
      <ClosingCta />
      <footer className="on-dark bg-asphalt text-white">
        <div className="shell grid grid-cols-2 gap-x-8 gap-y-12 pt-16 pb-14 lg:grid-cols-[1.7fr_1fr_1fr_1fr_1fr]">
          <div className="max-lg:col-span-2">
            <Logo height={68} />
            <p className="mt-5 max-w-[34ch] text-[#c3cad0]">
              Location de voitures à Casablanca, de la citadine au Range Rover Sport, avec livraison
              dans les autres villes.
            </p>
            <address className="mt-5 text-[#c3cad0] not-italic">
              {site.address.street}
              <br />
              {site.address.district}, {site.address.city} {site.address.postalCode}
              <br />
              {site.hours.days}, {site.hours.text}
            </address>
          </div>
          <Column title="Nos voitures">
            {groups.map((group) => (
              <li key={group.id}>
                <Link to="/nos-voitures/" search={groupSearch(group)} className={row}>
                  {group.title}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/nos-voitures/" className={row}>
                Toute la flotte
              </Link>
            </li>
          </Column>
          <Column title="Votre location">
            {navigation.slice(1).map((item) => (
              <li key={item.to}>
                <Link to={item.to} className={row}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/conditions-de-location/" className={row}>
                Conditions de location
              </Link>
            </li>
          </Column>
          <Column title="Nous joindre">
            <li>
              <a className={`${row} price`} href={site.phone.href}>
                {site.phone.display}
              </a>
            </li>
            <li>
              <a
                className={row}
                href={whatsappLink("Bonjour Lamyacars, j'ai une question.")}
                {...external}
              >
                WhatsApp
              </a>
            </li>
            <li>
              <a className={row} href={site.links.directions} {...external}>
                Itinéraire
              </a>
            </li>
          </Column>
          <Column title="Nous suivre">
            <li>
              <a className={row} href={site.links.instagram} {...external}>
                Instagram
              </a>
            </li>
            <li>
              <a className={row} href={site.links.facebook} {...external}>
                Facebook
              </a>
            </li>
            <li>
              <a className={row} href={site.links.reviews} {...external}>
                Avis Google
              </a>
            </li>
          </Column>
        </div>
        <div className="shell">
          <p className="border-t border-line-dark py-6 pr-20 text-[14px] text-mist">
            {site.name}, {site.address.city}. Modèle ou équivalent, images non contractuelles. Prix
            en dirhams, confirmés par l'agence avant chaque location.
          </p>
        </div>
      </footer>
    </>
  );
}
