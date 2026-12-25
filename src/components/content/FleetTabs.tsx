import { Link } from "@tanstack/react-router";
import { useId, useRef, useState } from "react";

import { CarTile } from "@/components/fleet/CarTile";
import { getCar } from "@/lib/fleet";
import { carsOf, groups, groupSearch } from "@/lib/groups";

/** Three cars per family, chosen to show its range of prices. */
const picks: Record<string, string[]> = {
  luxe: [
    "location-range-rover-sport-casablanca",
    "location-maserati-grecale-casablanca",
    "location-mercedes-cla-220-casablanca",
  ],
  suv: [
    "location-cupra-formentor-casablanca",
    "location-nissan-qashqai-casablanca",
    "location-nissan-juke-casablanca",
  ],
  compactes: ["renault-clio5", "kia-picanto", "location-volkswagen-golf-8-casablanca"],
  utilitaires: [
    "location-kia-carnival-casablanca",
    "location-fiat-scudo-casablanca",
    "location-dacia-jogger-casablanca",
  ],
};

const labels = { luxe: "Luxe", suv: "SUV", compactes: "Compactes", utilitaires: "Familiales" };

export function FleetTabs() {
  const id = useId();
  const [current, setCurrent] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const group = groups[current]!;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div ref={tabs} role="tablist" aria-label="Famille de voitures" className="tabs">
          {groups.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`${id}-tab-${item.id}`}
              aria-selected={index === current}
              aria-controls={`${id}-panel`}
              tabIndex={index === current ? 0 : -1}
              className="tab"
              onClick={() => setCurrent(index)}
              onKeyDown={(event) => {
                const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
                if (!step) return;
                const next = (current + step + groups.length) % groups.length;
                setCurrent(next);
                tabs.current?.querySelectorAll<HTMLElement>("[role=tab]")[next]?.focus();
              }}
            >
              {labels[item.id]}
            </button>
          ))}
        </div>
        <Link
          to="/nos-voitures/"
          search={groupSearch(group)}
          className="link inline-flex min-h-11 items-center"
        >
          Voir les {carsOf(group).length} véhicules de cette famille
        </Link>
      </div>
      <ul
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${group.id}`}
        className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {picks[group.id]!.map(getCar).map((car, index) => (
          <li key={car.slug} className={index === 2 ? "sm:max-lg:hidden" : ""}>
            <CarTile car={car} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw" />
          </li>
        ))}
      </ul>
    </div>
  );
}
