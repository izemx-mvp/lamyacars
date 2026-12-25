import { Link } from "@tanstack/react-router";

import { formatPrice } from "@/lib/fleet";
import { carsOf, groups, groupSearch, startingPrice } from "@/lib/groups";
import { Photo } from "./Photo";

/** Four photographs, one per family of cars. */
export function GroupPanels() {
  return (
    <ul className="groups">
      {groups.map((group) => {
        const cars = carsOf(group);
        return (
          <li key={group.id} className={`group-${group.id}`}>
            <Link to="/nos-voitures/" search={groupSearch(group)} className="group-panel">
              <div className="group-frame">
                <Photo
                  name={group.photo}
                  alt={group.alt}
                  sizes="(min-width: 900px) 58vw, 100vw"
                  className="group-photo"
                />
              </div>
              <div className="group-text">
                <div className="min-w-0">
                  <h3 className="title-2">{group.title}</h3>
                  <p className="mt-2 max-w-[44ch] text-[16px] text-white/85">{group.text}</p>
                </div>
                <p className="price shrink-0 leading-snug">
                  <span className="block text-[15px] text-white/85">{cars.length} véhicules</span>
                  <strong className="block text-[19px]">
                    dès {formatPrice(startingPrice(group))}
                  </strong>
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
