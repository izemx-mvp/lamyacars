/** Fleet filters. They live in the URL, so a filtered list can be shared. */
import { type Car, type Category, categories, categoryLabel, fleet, formatPrice } from "./fleet";

export interface FleetSearch {
  /** One or several categories, joined with a dot: "citadine.suv" */
  categorie?: string;
  boite?: "manuelle" | "automatique";
  /** 5 for five seats, 7 for seven or more */
  places?: 5 | 7;
  marque?: string;
  prixmax?: number;
  tri?: "decroissant";
}

export const brands = [...new Set(fleet.map((car) => car.brand))].sort((a, b) =>
  a.localeCompare(b, "fr"),
);
/** The slider moves over real prices: they are far too uneven for a linear scale. */
export const priceSteps = [...new Set(fleet.map((car) => car.pricePerDay))].sort((a, b) => a - b);

export function parseFleetSearch(raw: Record<string, unknown>): FleetSearch {
  const search: FleetSearch = {};
  const ids = selectedCategories({ categorie: String(raw["categorie"] ?? "") });
  if (ids.length) search.categorie = ids.join(".");
  if (raw["boite"] === "manuelle" || raw["boite"] === "automatique") search.boite = raw["boite"];
  const seats = Number(raw["places"]);
  if (seats === 5 || seats === 7) search.places = seats;
  const brand = brands.find((item) => item === String(raw["marque"] ?? ""));
  if (brand) search.marque = brand;
  const max = Number(raw["prixmax"]);
  if (max > 0) search.prixmax = max;
  if (raw["tri"] === "decroissant") search.tri = "decroissant";
  return search;
}

export function selectedCategories(search: FleetSearch): Category[] {
  const wanted = (search.categorie ?? "").split(".");
  return categories.map((item) => item.id).filter((id) => wanted.includes(id));
}

export function filterFleet(search: FleetSearch): Car[] {
  const ids = selectedCategories(search);
  const direction = search.tri === "decroissant" ? -1 : 1;
  return fleet
    .filter(
      (car) =>
        (!ids.length || ids.includes(car.category)) &&
        (!search.boite || car.gearbox === search.boite) &&
        (!search.places || (search.places === 7 ? car.seats >= 7 : car.seats === 5)) &&
        (!search.marque || car.brand === search.marque) &&
        (!search.prixmax || car.pricePerDay <= search.prixmax),
    )
    .sort((a, b) => (a.pricePerDay - b.pricePerDay) * direction);
}

type FilterKey = Exclude<keyof FleetSearch, "tri">;

export function activeFilters(search: FleetSearch): { key: FilterKey; label: string }[] {
  const list: { key: FilterKey; label: string }[] = [];
  const ids = selectedCategories(search);
  if (ids.length) list.push({ key: "categorie", label: ids.map(categoryLabel).join(", ") });
  if (search.boite) list.push({ key: "boite", label: `Boîte ${search.boite}` });
  if (search.places) {
    list.push({ key: "places", label: search.places === 7 ? "7 places et plus" : "5 places" });
  }
  if (search.marque) list.push({ key: "marque", label: search.marque });
  if (search.prixmax) {
    list.push({ key: "prixmax", label: `Jusqu'à ${formatPrice(search.prixmax)}` });
  }
  return list;
}

export function withoutFilter(search: FleetSearch, key: FilterKey): FleetSearch {
  const next = { ...search };
  delete next[key];
  return next;
}

/** The filter whose removal brings back the most cars. */
export function strictestFilter(search: FleetSearch) {
  return activeFilters(search)
    .map((item) => ({ ...item, count: filterFleet(withoutFilter(search, item.key)).length }))
    .sort((a, b) => b.count - a.count)[0];
}

export const countCars = (count: number) => `${count} voiture${count > 1 ? "s" : ""}`;
