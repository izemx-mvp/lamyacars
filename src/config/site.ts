/** Every fact about the agency. Nothing on the site may state a fact that is not here or in fleet.json. */
export const site = {
  name: "Lamyacars",
  /** Preview build: keeps every page out of search engines. Set to false when the site goes live. */
  noindex: true,
  phone: { display: "+212 631 621 621", href: "tel:+212631621621" },
  whatsappNumber: "212631621621",
  address: {
    street: "265 Bd Mohammed Zerktouni",
    district: "Maarif",
    city: "Casablanca",
    postalCode: "20000",
    latitude: 33.5865155,
    longitude: -7.6306282,
  },
  hours: {
    days: "Lundi à samedi",
    open: 8,
    close: 18,
    text: "8h–18h",
    closed: "Fermé le dimanche",
  },
  assistance: "Assistance 24h/24 pendant la location",
  links: {
    facebook: "https://facebook.com/Lamyacars",
    instagram: "https://instagram.com/lamyacars",
    reviews: "https://share.google/5lnlAchD9XtxLPGPa",
    directions: "https://maps.app.goo.gl/YcQEv6SvdqCytY2SA",
    /** Google Maps, "Partager", "Intégrer une carte". */
    map: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3323.7239689331614!2d-7.633203124303336!3d33.58651547333608!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xda7d3572d04b99d%3A0xaa1f526ed9c0a277!2sLamyacars%20location%20de%20voitures%20de%20luxe%20Casablanca!5e0!3m2!1sfr!2sma!4v1798199053265!5m2!1sfr!2sma",
  },
  included: ["Assurance tous risques", "Kilométrage illimité", "Assistance 24h/24"],
  notIncluded: ["Carburant", "Péages", "Conducteur additionnel"],
  driver: { age: 22, licenceYears: 2 },
  documents: "Permis de conduire, et carte nationale (CIN) ou passeport",
  excess: { economy: 5000, large: 7000, luxury: 10000 },
  cancellation: "2 à 3 jours avant le départ",
} as const;

export const fullAddress = `${site.address.street}, ${site.address.district}, ${site.address.city} ${site.address.postalCode}`;

export function whatsappLink(message: string): string {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
