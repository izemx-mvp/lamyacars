import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { SlidersHorizontal, X } from "lucide-react";
import { Fragment, useRef } from "react";

import { CarTile } from "@/components/fleet/CarTile";
import { Filters } from "@/components/fleet/Filters";
import { Commitments } from "@/components/content/Commitments";
import { FaqList } from "@/components/content/FaqList";
import { whatsappLink } from "@/config/site";
import { pickFaq } from "@/data/faq";
import {
  carImage,
  categories,
  type Category,
  cheapest,
  cheapestIn,
  fleet,
  formatPrice,
  getCar,
} from "@/lib/fleet";
import {
  activeFilters,
  countCars,
  type FleetSearch,
  filterFleet,
  parseFleetSearch,
  selectedCategories,
  strictestFilter,
  withoutFilter,
} from "@/lib/fleetFilters";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/nos-voitures")({
  validateSearch: parseFleetSearch,
  head: () =>
    pageHead(
      `Nos ${fleet.length} voitures à louer à Casablanca`,
      `Citadines, berlines, SUV, familiales et voitures de luxe à louer à Casablanca, dès ${formatPrice(cheapest().pricePerDay)} par jour. Assurance tous risques et kilométrage illimité.`,
    ),
  component: FleetPage,
});

/** The car that stands for each category in the row at the top of the page. */
const faces: Record<Category, string> = {
  citadine: "renault-clio5",
  berline: "location-volkswagen-golf-8-casablanca",
  suv: "location-cupra-formentor-casablanca",
  familiale: "location-kia-carnival-casablanca",
  luxe: "location-range-rover-sport-casablanca",
};

function CategoryRow({
  selected,
  onToggle,
}: {
  selected: Category[];
  onToggle: (id: Category) => void;
}) {
  return (
    <ul className="category-row no-scrollbar" aria-label="Catégories">
      {categories.map(({ id, plural }) => (
        <li key={id}>
          <button
            type="button"
            className="category"
            aria-pressed={selected.includes(id)}
            onClick={() => onToggle(id)}
          >
            <img src={carImage(getCar(faces[id]), 480)} alt="" width={480} height={270} />
            <span className="block font-semibold">{plural}</span>
            <span className="price block text-[14px] text-slate">
              {fleet.filter((car) => car.category === id).length} voitures, dès{" "}
              {formatPrice(cheapestIn(id).pricePerDay)}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Sits among the cars, for visitors who cannot choose. */
function AdviceTile() {
  return (
    <li className="advice on-dark">
      <div className="max-w-[56ch]">
        <h2 className="title-2">Vous hésitez ?</h2>
        <p className="mt-2 text-[#cfd6db]">
          Donnez vos dates, le nombre de passagers et votre budget. L'agence vous propose une
          voiture disponible.
        </p>
      </div>
      <a
        className="btn btn-primary"
        href={whatsappLink(
          "Bonjour Lamyacars, j'hésite entre plusieurs voitures. Mes dates, le nombre de passagers et mon budget : ",
        )}
        target="_blank"
        rel="noopener noreferrer"
      >
        Demander conseil
      </a>
    </li>
  );
}

function FleetPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const sheet = useRef<HTMLDialogElement>(null);
  const cars = filterFleet(search);
  const active = activeFilters(search);
  const strictest = cars.length ? undefined : strictestFilter(search);

  const change = (next: FleetSearch) =>
    void navigate({ search: next, replace: true, resetScroll: false });
  const clear = () => change(search.tri ? { tri: search.tri } : {});

  const toggle = (id: Category) => {
    const selected = selectedCategories(search);
    const next = selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id];
    const { categorie: _, ...rest } = search;
    change(next.length ? { ...rest, categorie: next.join(".") } : rest);
  };

  return (
    <>
      <div className="fleet-head on-dark">
        <div className="shell">
          <div className="section-head">
            <h1 className="title-hero">Nos voitures</h1>
            <p className="lead">
              {fleet.length} modèles, de {formatPrice(cheapest().pricePerDay)} à{" "}
              {formatPrice(Math.max(...fleet.map((car) => car.pricePerDay)))} par jour. Assurance
              tous risques, kilométrage illimité et assistance 24h/24 compris.
            </p>
          </div>
          <CategoryRow selected={selectedCategories(search)} onToggle={toggle} />
        </div>
      </div>

      <div className="shell grid gap-10 pt-10 pb-24 lg:grid-cols-[240px_minmax(0,1fr)] lg:pt-14">
        <aside aria-label="Filtres" className="hidden lg:block">
          <div className="fleet-filters">
            <Filters search={search} onChange={change} />
          </div>
        </aside>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <p role="status" className="font-semibold">
              {countCars(cars.length)}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn btn-line min-h-12 px-4 py-2 lg:hidden"
                onClick={() => sheet.current?.showModal()}
              >
                <SlidersHorizontal size={18} aria-hidden="true" />
                Filtrer{active.length ? ` (${active.length})` : ""}
              </button>
              <select
                aria-label="Trier"
                className="input w-auto"
                value={search.tri ?? ""}
                onChange={(event) => {
                  const { tri: _, ...rest } = search;
                  change(event.target.value ? { ...rest, tri: "decroissant" } : rest);
                }}
              >
                <option value="">Prix croissant</option>
                <option value="decroissant">Prix décroissant</option>
              </select>
            </div>
          </div>

          {active.length > 0 && (
            <ul className="flex flex-wrap gap-x-5 pt-3" aria-label="Filtres actifs">
              {active.map((item) => (
                <li key={item.key}>
                  <button
                    type="button"
                    className="inline-flex min-h-11 items-center gap-1.5 text-[15px] hover:underline"
                    onClick={() => change(withoutFilter(search, item.key))}
                  >
                    <span className="sr-only">Retirer </span>
                    {item.label}
                    <X size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
              <li>
                <button type="button" className="link min-h-11 text-[15px]" onClick={clear}>
                  Tout effacer
                </button>
              </li>
            </ul>
          )}

          {cars.length > 0 ? (
            <ul className="grid gap-5 pt-7 sm:grid-cols-2 xl:grid-cols-3">
              {cars.map((car, index) => (
                <Fragment key={car.slug}>
                  {index === 6 && <AdviceTile />}
                  <li>
                    <CarTile
                      car={car}
                      heading="h2"
                      eager={index < 2}
                      sizes="(min-width: 1280px) 24vw, (min-width: 1024px) 34vw, (min-width: 640px) 46vw, 92vw"
                    />
                  </li>
                </Fragment>
              ))}
            </ul>
          ) : (
            <div className="py-16">
              <h2 className="title-2">Aucune voiture ne correspond</h2>
              {strictest && (
                <>
                  <p className="mt-4 text-slate">
                    {strictest.count > 0
                      ? `Sans le filtre « ${strictest.label} », ${countCars(strictest.count)} ${strictest.count > 1 ? "correspondent" : "correspond"} à votre recherche.`
                      : "Vos filtres ne vont pas ensemble."}
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary mt-6"
                    onClick={() =>
                      strictest.count > 0 ? change(withoutFilter(search, strictest.key)) : clear()
                    }
                  >
                    {strictest.count > 0 ? "Retirer ce filtre" : "Effacer les filtres"}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-line">
        <Commitments />
      </div>
      <section aria-labelledby="choisir" className="section bg-studio">
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-20">
          <h2 id="choisir" className="title-1">
            Avant de choisir
          </h2>
          <FaqList items={pickFaq("model", "automatic", "seats", "long", "documents")} />
        </div>
      </section>

      <dialog
        ref={sheet}
        aria-label="Filtres"
        className="mx-0 mt-auto mb-0 max-h-[88dvh] w-full max-w-none bg-white text-asphalt backdrop:bg-asphalt/60 lg:hidden"
        onClick={(event) => event.target === sheet.current && sheet.current?.close()}
      >
        <div className="flex max-h-[88dvh] flex-col">
          <div className="flex items-center justify-between border-b border-line px-6 py-3">
            <h2 className="title-3">Filtres</h2>
            <button
              type="button"
              className="-mr-2.5 grid size-11 place-items-center"
              aria-label="Fermer les filtres"
              onClick={() => sheet.current?.close()}
            >
              <X aria-hidden="true" />
            </button>
          </div>
          <div className="overflow-y-auto px-6 py-6">
            <Filters search={search} onChange={change} />
          </div>
          <div className="flex gap-3 border-t border-line px-6 py-4">
            <button type="button" className="btn btn-line px-4" onClick={clear}>
              Effacer
            </button>
            <button
              type="button"
              className="btn btn-primary flex-1"
              onClick={() => sheet.current?.close()}
            >
              Voir {countCars(cars.length)}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
