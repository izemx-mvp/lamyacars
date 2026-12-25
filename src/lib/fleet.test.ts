// @vitest-environment node
import { describe, expect, it } from "vitest";

import { carImage, carName, fleet, formatPrice, getCar, similarCars } from "./fleet";
import { filterFleet, parseFleetSearch, strictestFilter } from "./fleetFilters";

describe("fleet", () => {
  it("holds 42 cars with unique addresses", () => {
    expect(new Set(fleet.map((car) => car.slug)).size).toBe(42);
  });
  it("names cars and formats prices", () => {
    expect(carName(getCar("renault-clio5"))).toBe("Renault Clio 5");
    expect(carName(getCar("location-range-rover-sport-casablanca"))).toBe("Range Rover Sport");
    expect(formatPrice(3991).replace(/\u00a0/g, " ")).toBe("3 991 DH");
    expect(carImage(getCar("location-audi-q8-casablanca"), 480)).toMatch(/-480\.webp$/);
  });
  it("suggests three other cars, same category first", () => {
    const car = getCar("location-audi-q8-casablanca");
    const similar = similarCars(car);
    expect(similar).toHaveLength(3);
    expect(similar.every((item) => item.category === "luxe" && item.slug !== car.slug)).toBe(true);
  });
});

describe("fleet filters", () => {
  it("combines filters and sorts by price", () => {
    const cars = filterFleet({ categorie: "suv.luxe", boite: "automatique", prixmax: 700 });
    expect(cars.length).toBeGreaterThan(0);
    expect(cars.every((car) => car.category === "suv" && car.pricePerDay <= 700)).toBe(true);
    const prices = cars.map((car) => car.pricePerDay);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
  it("counts seven seats and more together", () => {
    expect(filterFleet({ places: 7 }).map((car) => car.seats)).toContain(9);
  });
  it("ignores unknown values in the address", () => {
    expect(
      parseFleetSearch({ categorie: "avion", boite: "x", marque: "BMW", prixmax: "a" }),
    ).toEqual({});
  });
  it("finds the filter to remove when nothing matches", () => {
    const search = { marque: "Maserati", prixmax: 300 } as const;
    expect(filterFleet(search)).toHaveLength(0);
    expect(strictestFilter(search)?.key).toBe("marque");
  });
});
