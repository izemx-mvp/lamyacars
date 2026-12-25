import { type Category, cheapestIn, fleet } from "@/lib/fleet";

/** The four families shown to visitors. Each one opens the fleet page, already filtered. */
export interface Group {
  id: "luxe" | "compactes" | "suv" | "utilitaires";
  title: string;
  text: string;
  categories: Category[];
  photo: string;
  alt: string;
}

export const groups: Group[] = [
  {
    id: "luxe",
    title: "Voitures de luxe",
    text: "Range Rover, Maserati, Audi et Mercedes, pour un rendez-vous, un mariage ou le plaisir.",
    categories: ["luxe"],
    photo: "luxe",
    alt: "Range Rover Evoque blanc dans une rue du centre-ville",
  },
  {
    id: "suv",
    title: "SUV et 4x4",
    text: "Une position haute et de la place, pour la ville, l'autoroute et les longs week-ends.",
    categories: ["suv"],
    photo: "suv",
    alt: "Cupra Formentor au coucher du soleil",
  },
  {
    id: "compactes",
    title: "Voitures compactes",
    text: "Citadines et berlines faciles à vivre à Casablanca, aux prix les plus bas de la flotte.",
    categories: ["citadine", "berline"],
    photo: "compactes",
    alt: "Renault Clio rouge à un carrefour",
  },
  {
    id: "utilitaires",
    title: "Familiales et utilitaires",
    text: "De 5 à 9 places, pour partir à plusieurs, avec des bagages ou du matériel.",
    categories: ["familiale"],
    photo: "utilitaires",
    alt: "Fourgon Renault bleu sur la route",
  },
];

export const carsOf = (group: Group) =>
  fleet.filter((car) => group.categories.includes(car.category));

export const startingPrice = (group: Group) => cheapestIn(...group.categories).pricePerDay;

export const groupSearch = (group: Group) => ({ categorie: group.categories.join(".") });

export const brandNames = [...new Set(fleet.map((car) => car.brand))].sort((a, b) =>
  a.localeCompare(b, "fr"),
);
