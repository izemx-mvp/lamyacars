import { fullAddress, site } from "@/config/site";
import { cheapest, fleet } from "@/lib/fleet";

/** Title, description and social tags of one page. */
export function pageHead(title: string, description: string, image?: string) {
  const fullTitle = `${title} | ${site.name}`;
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      ...(image ? [{ property: "og:image", content: image }] : []),
    ],
  };
}

const prices = fleet.map((car) => car.pricePerDay);

export const structuredData = {
  "@context": "https://schema.org",
  "@type": "AutoRental",
  name: site.name,
  telephone: site.phone.display,
  address: {
    "@type": "PostalAddress",
    streetAddress: `${site.address.street}, ${site.address.district}`,
    addressLocality: site.address.city,
    postalCode: site.address.postalCode,
    addressCountry: "MA",
  },
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "08:00",
    closes: "18:00",
  },
  priceRange: `${cheapest().pricePerDay}-${Math.max(...prices)} MAD`,
  geo: {
    "@type": "GeoCoordinates",
    latitude: site.address.latitude,
    longitude: site.address.longitude,
  },
  hasMap: site.links.directions,
  sameAs: [site.links.facebook, site.links.instagram],
  description: `Location de voitures à Casablanca, ${fullAddress}.`,
};
