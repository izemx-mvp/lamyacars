import { createFileRoute } from "@tanstack/react-router";

import { BookingForm } from "@/components/booking/BookingForm";
import { Commitments } from "@/components/content/Commitments";
import {
  AgencySection,
  Delivery,
  Families,
  FaqSection,
  Guarantee,
  HowItWorks,
  Price,
  Selection,
  Situations,
} from "@/components/home/HomeSections";
import { HomeStory } from "@/components/story/HomeStory";
import { cheapest, fleet, formatPrice } from "@/lib/fleet";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => {
    const head = pageHead(
      "Location de voitures de luxe à Casablanca",
      `${fleet.length} voitures à louer à Casablanca, du Range Rover Sport à la citadine, dès ${formatPrice(cheapest().pricePerDay)} par jour. Livraison chez vous ou à l'aéroport Mohammed V.`,
    );
    const poster = {
      rel: "preload",
      as: "image",
      type: "image/webp",
      fetchPriority: "high",
    } as const;
    return {
      ...head,
      links: [
        {
          ...poster,
          href: "/sequence/range-rover/poster-m.webp",
          media: "(max-aspect-ratio: 1/1)",
        },
        {
          ...poster,
          href: "/sequence/range-rover/poster-d.webp",
          media: "(min-aspect-ratio: 1001/1000)",
        },
      ],
    };
  },
  component: Home,
});

function Home() {
  return (
    <>
      <HomeStory booking={<BookingForm />} />
      <div id="suite" tabIndex={-1} className="outline-none">
        <Commitments />
        <Families />
        <Selection />
        <Price />
        <Delivery />
        <HowItWorks />
        <Guarantee />
        <Situations />
        <AgencySection />
        <FaqSection />
      </div>
    </>
  );
}
