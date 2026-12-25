import data from "@/data/fleet.json";

export type Category = "citadine" | "berline" | "suv" | "familiale" | "luxe";
export type Gearbox = "manuelle" | "automatique";

export interface Car {
  slug: string;
  brand: string;
  model: string;
  pricePerDay: number;
  gearbox: Gearbox;
  seats: number;
  /** Unknown for a few cars: show nothing rather than a guess. */
  bags: number | null;
  category: Category;
  image: string;
}

export const fleet = data as Car[];

export const categories: { id: Category; label: string; plural: string }[] = [
  { id: "citadine", label: "Citadine", plural: "Citadines" },
  { id: "berline", label: "Berline", plural: "Berlines" },
  { id: "suv", label: "SUV", plural: "SUV" },
  { id: "familiale", label: "Familiale", plural: "Familiales" },
  { id: "luxe", label: "Luxe", plural: "Luxe" },
];

export const everydayCategories: Category[] = ["citadine", "berline", "suv", "familiale"];

export const categoryLabel = (id: Category) => categories.find((c) => c.id === id)?.label ?? id;

export const findCar = (slug: string) => fleet.find((car) => car.slug === slug);

export function getCar(slug: string): Car {
  const car = findCar(slug);
  if (!car) throw new Error(`Unknown car: ${slug}`);
  return car;
}

/** "Range Rover Sport" already names its maker, "Clio 5" needs it. */
export const carName = (car: Car) =>
  car.model.startsWith("Range Rover") || car.model.startsWith(car.brand)
    ? car.model
    : `${car.brand} ${car.model}`;

export const carImage = (car: Car, width: 480 | 960) =>
  car.image.replace(/\.\w+$/, `-${width}.webp`);

export function cheapest(cars: Car[] = fleet): Car {
  const first = [...cars].sort((a, b) => a.pricePerDay - b.pricePerDay)[0];
  if (!first) throw new Error("Empty car list");
  return first;
}

export const cheapestIn = (...ids: Category[]) =>
  cheapest(fleet.filter((car) => ids.includes(car.category)));

/** "3 991 DH", with non-breaking spaces so a price never splits over two lines. */
export const formatPrice = (value: number) =>
  `${String(Math.round(value)).replace(/\B(?=(\d{3})+$)/g, "\u00a0")}\u00a0DH`;

export const specs = (car: Car) =>
  [`${car.seats} places`, car.bags ? `${car.bags} bagages` : null, car.gearbox]
    .filter(Boolean)
    .join(", ");

/** Same category first, then the closest price. */
export function similarCars(car: Car, count = 3): Car[] {
  const distance = (other: Car) =>
    Math.abs(other.pricePerDay - car.pricePerDay) + (other.category === car.category ? 0 : 1e6);
  return fleet
    .filter((other) => other.slug !== car.slug)
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, count);
}

/** The two cars filmed for the scroll story, and their frame folders. */
export const turntables: Record<string, string> = {
  "location-range-rover-sport-casablanca": "/sequence/range-rover",
  "renault-clio5": "/sequence/clio",
};
/** Extra studio views, shown on the page of the car: `/studio/<name>-640.webp` and `-1200.webp`. */
export const studioViews: Record<string, { name: string; alt: string }[]> = {
  "location-cupra-formentor-casablanca": [
    { name: "cupra-formentor-cote", alt: "Cupra Formentor vu de côté" },
    { name: "cupra-formentor-arriere", alt: "Cupra Formentor vu de l'arrière" },
  ],
  "location-fiat-scudo-casablanca": [
    { name: "fiat-scudo-ouvert", alt: "Fiat Scudo, porte latérale ouverte sur les sièges" },
    { name: "fiat-scudo-arriere", alt: "Fiat Scudo vu de l'arrière" },
  ],
};
export const RANGE_ROVER = "location-range-rover-sport-casablanca";
export const FORMENTOR = "location-cupra-formentor-casablanca";
export const SCUDO = "location-fiat-scudo-casablanca";
export const CLIO = "renault-clio5";

const uses: Record<Category, string> = {
  citadine: "Un petit gabarit, facile à garer dans le centre de Casablanca.",
  berline: "Une voiture équilibrée, à l'aise en ville comme sur l'autoroute.",
  suv: "Une position de conduite haute, pour la ville comme pour les longs trajets.",
  familiale: "De la place pour voyager à plusieurs, ou pour charger du matériel.",
  luxe: "Pour un rendez-vous important, une cérémonie, ou simplement pour vous faire plaisir.",
};

/** Two sentences for the page of a car, built from its data. */
export const carSummary = (car: Car) =>
  `${uses[car.category]} ${car.seats} places${car.bags ? `, ${car.bags} bagages` : ""} et une boîte ${car.gearbox}.`;
