import { Link } from "@tanstack/react-router";

import { OpenStatus } from "@/components/content/OpenStatus";
import { WhatsAppIcon } from "@/components/chat/ChatWidget";
import { site, whatsappLink } from "@/config/site";
import { fleet } from "@/lib/fleet";
import { LightTrail } from "./LightTrail";

/** Last screen of every page, above the footer. */
export function ClosingCta() {
  return (
    <section aria-labelledby="reserver-fin" className="closing on-dark">
      <img
        src="/studio/range-rover-1920.webp"
        srcSet="/studio/range-rover-960.webp 960w, /studio/range-rover-1920.webp 1920w"
        sizes="(max-width: 700px) 180vw, 100vw"
        width={1920}
        height={1080}
        alt=""
        loading="lazy"
      />
      <LightTrail />
      <div className="shell closing-text">
        <h2 id="reserver-fin" className="title-hero max-w-[13ch]">
          Dites-nous vos dates
        </h2>
        <p className="lead mt-5">
          L'agence vous répond avec une voiture disponible, le prix final et la caution. Vous
          décidez ensuite.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            className="btn btn-whatsapp"
            href={whatsappLink("Bonjour Lamyacars, je cherche une voiture. Mes dates : ")}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="size-5">
              <WhatsAppIcon />
            </span>
            Écrire sur WhatsApp
          </a>
          <Link to="/nos-voitures/" className="btn btn-line">
            Voir les {fleet.length} voitures
          </Link>
        </div>
        <p className="mt-7 flex flex-wrap gap-x-7 gap-y-2 text-[16px]">
          <a className="price underline underline-offset-4" href={site.phone.href}>
            {site.phone.display}
          </a>
          <OpenStatus />
        </p>
      </div>
    </section>
  );
}
