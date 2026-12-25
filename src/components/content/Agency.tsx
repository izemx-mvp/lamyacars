import { Clock, MapPin, Phone, Star } from "lucide-react";

import { fullAddress, site } from "@/config/site";
import { OpenStatus } from "./OpenStatus";

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/** The Google map of the agency. It only loads when the visitor gets close to it. */
export function AgencyMap() {
  return (
    <div className="map">
      <iframe
        title={`Plan : ${site.name}, ${fullAddress}`}
        src={site.links.map}
        className="absolute inset-0 size-full border-0"
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}

/** Address, hours, phone and reviews: everything needed to check that the agency is real. */
export function AgencyDetails() {
  return (
    <ul className="details">
      <li>
        <MapPin size={24} strokeWidth={1.6} aria-hidden="true" />
        <div>
          <address className="not-italic">
            <strong>{site.address.street}</strong>
            <br />
            {site.address.district}, {site.address.city} {site.address.postalCode}
          </address>
          <a className="link" href={site.links.directions} {...external}>
            Ouvrir l'itinéraire
          </a>
        </div>
      </li>
      <li>
        <Clock size={24} strokeWidth={1.6} aria-hidden="true" />
        <div>
          <strong>
            {site.hours.days}, {site.hours.text}
          </strong>
          <br />
          {site.hours.closed}. {site.assistance}.
          <br />
          <OpenStatus className="mt-1 text-[15px] text-slate" />
        </div>
      </li>
      <li>
        <Phone size={24} strokeWidth={1.6} aria-hidden="true" />
        <div>
          <strong className="price">{site.phone.display}</strong>
          <br />
          Le même numéro au téléphone et sur WhatsApp.
          <br />
          <a className="link" href={site.phone.href}>
            Appeler l'agence
          </a>
        </div>
      </li>
      <li>
        <Star size={24} strokeWidth={1.6} aria-hidden="true" />
        <div>
          <strong>Les avis de nos clients</strong>
          <br />
          Ils sont publiés sur Google, sans tri de notre part.
          <br />
          <a className="link" href={site.links.reviews} {...external}>
            Lire les avis sur Google
          </a>
        </div>
      </li>
    </ul>
  );
}
