import { createFileRoute } from "@tanstack/react-router";
import { Clock, Phone } from "lucide-react";

import { BookingForm } from "@/components/booking/BookingForm";
import { WhatsAppIcon } from "@/components/chat/ChatWidget";
import { AgencyDetails, AgencyMap } from "@/components/content/Agency";
import { FaqList } from "@/components/content/FaqList";
import { OpenStatus } from "@/components/content/OpenStatus";
import { SectionHead } from "@/components/content/SectionHead";
import { PageHero } from "@/components/layout/PageHero";
import { site, whatsappLink } from "@/config/site";
import { pickFaq } from "@/data/faq";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/contactez-lamyacars")({
  head: () =>
    pageHead(
      "Contact et réservation",
      `Joindre Lamyacars à Casablanca : WhatsApp et téléphone ${site.phone.display}, ${site.address.street}. Du lundi au samedi, ${site.hours.text}.`,
    ),
  component: Contact,
});

function Contact() {
  return (
    <>
      <PageHero
        title="Parlons de votre location"
        photo="suv"
        position="50% 62%"
        aside={<BookingForm title="Demander une réservation" />}
      >
        <p>
          Remplissez le formulaire, il prépare votre message. Ou écrivez et appelez directement :
          c'est le même numéro.
        </p>
        <ul className="channels">
          <li>
            <a
              href={whatsappLink("Bonjour Lamyacars, j'ai une question.")}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="size-6 text-[#25d366]">
                <WhatsAppIcon />
              </span>
              <span>
                <strong>WhatsApp</strong>
                Le plus simple pour envoyer vos dates
              </span>
            </a>
          </li>
          <li>
            <a href={site.phone.href}>
              <Phone aria-hidden="true" />
              <span>
                <strong className="price">{site.phone.display}</strong>
                Pour parler à l'agence
              </span>
            </a>
          </li>
          <li>
            <div>
              <Clock aria-hidden="true" />
              <span>
                <strong>
                  {site.hours.days}, {site.hours.text}
                </strong>
                <OpenStatus />
              </span>
            </div>
          </li>
        </ul>
      </PageHero>

      <section aria-labelledby="agence" className="section">
        <div className="shell">
          <SectionHead id="agence" title="Passer à l'agence">
            <p>Au Maarif, sur le boulevard Zerktouni. Le départ de l'agence est sans frais.</p>
          </SectionHead>
          <div className="grid items-stretch gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16">
            <AgencyMap />
            <AgencyDetails />
          </div>
        </div>
      </section>

      <section aria-labelledby="avant" className="section bg-studio">
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-20">
          <h2 id="avant" className="title-1">
            Peut-être déjà répondu
          </h2>
          <FaqList items={pickFaq("documents", "deposit", "cities", "cancellation", "hours")} />
        </div>
      </section>
    </>
  );
}
