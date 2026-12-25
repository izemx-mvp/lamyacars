// @vitest-environment node
import { describe, expect, it } from "vitest";

import { carName, fleet, getCar } from "@/lib/fleet";
import {
  type ChatState,
  findByBrand,
  findByModel,
  idle,
  mainChoices,
  matchTopic,
  normalize,
  respond,
  searchCars,
} from "./chatbot";

const plain = (lines: string[]) => lines.join(" ").replace(/\u00a0/g, " ");
const names = (text: string) => findByModel(text).map(carName);

/** Plays a conversation: "=value" is a click, anything else is typed. */
function play(...inputs: string[]) {
  let state: ChatState = idle;
  let turn = respond(state, "");
  for (const input of inputs) {
    turn = input.startsWith("=") ? respond(state, input, input.slice(1)) : respond(state, input);
    state = turn.state;
  }
  return turn;
}

describe("keyword matching", () => {
  it("ignores accents and capitals", () => {
    expect(normalize("  AÉROPORT, Citroën ! ")).toBe("aeroport citroen");
  });
  it.each([
    ["Quel est le prix ?", "price"],
    ["vos TARIFS svp", "price"],
    ["la cautoin est de combien", "deposit"],
    ["caution ?", "deposit"],
    ["permis étranger", "documents"],
    ["livraison aéroprt", "delivery"],
    ["êtes-vous ouverts dimanche", "hours"],
    ["assurance", "insurance"],
    ["je veux annuler", "cancellation"],
    ["location longue durée", "monthly"],
  ])("%s", (text, topic) => {
    expect(matchTopic(text)).toBe(topic);
  });
  it("lists automatic cars and seven-seaters", () => {
    const automatic = respond(idle, "automatique").answer.cars ?? [];
    expect(automatic).toHaveLength(3);
    expect(automatic.every((slug) => getCar(slug).gearbox === "automatique")).toBe(true);
    const large = respond(idle, "une voiture 7 places").answer.cars ?? [];
    expect(large.every((slug) => getCar(slug).seats >= 7)).toBe(true);
  });
});

describe("car names", () => {
  it("finds every model and every brand of the fleet", () => {
    for (const car of fleet) {
      expect(findByModel(car.model)[0]?.slug, car.model).toBe(car.slug);
      expect(findByBrand(car.brand), car.brand).toContain(car);
    }
  });
  it("accepts spelling mistakes", () => {
    expect(names("piccanto")).toEqual(["Kia Picanto"]);
    expect(names("prix de la qashquai ?")).toEqual(["Nissan Qashqai"]);
    expect(findByBrand("mercedez")[0]?.brand).toBe("Mercedes-Benz");
  });
  it("does not take a price for a Fiat 500", () => {
    expect(names("moins de 500 DH")).toEqual([]);
    expect(names("fiat 500")).toContain("Fiat 500");
  });
  it("shows the card of a named car", () => {
    const { answer } = respond(idle, "combien la clio");
    expect(answer.cars).toEqual(["renault-clio5"]);
    expect(plain(answer.text)).toContain("300 DH par jour");
  });
});

describe("car search", () => {
  it("returns three cars at most, inside the limits", () => {
    const { exact, cars } = searchCars({ type: "suv", gearbox: "automatique", max: 500 });
    expect(exact).toBe(true);
    expect(cars.length).toBeLessThanOrEqual(3);
    expect(cars.every((car) => car.category === "suv" && car.pricePerDay <= 500)).toBe(true);
  });
  it("shows the closest cars when nothing matches", () => {
    const { exact, cars } = searchCars({ type: "luxe", gearbox: "manuelle", max: 300 });
    expect(exact).toBe(false);
    expect(cars).toHaveLength(3);
    const turn = play("=menu:find", "=type:luxe", "=gearbox:manuelle", "=max:1200");
    expect(plain(turn.answer.text)).toMatch(/Aucune voiture/);
  });
});

describe("guided flows", () => {
  it("answers every main choice", () => {
    for (const { value } of mainChoices) {
      expect(respond(idle, "", value).answer.text.length).toBeGreaterThan(0);
    }
  });
  it("estimates with the booking rules, by click or by text", () => {
    const clicked = play("=menu:estimate", "clio", "=days:7", "=place:aeroport");
    const typed = play("=menu:estimate", "une Clio", "une semaine", "à l'aéroport");
    for (const { answer } of [clicked, typed]) {
      expect(plain(answer.text)).toContain("Estimation : 2 299 DH");
      const url = new URL(answer.links?.[0]?.href ?? "");
      expect(url.searchParams.get("text")).toContain("Renault Clio 5");
      expect(url.searchParams.get("text")).toContain("7 jours");
    }
  });
  it("leaves a flow when the visitor asks something else", () => {
    const turn = play("=menu:find", "quelle est la caution ?");
    expect(turn.state).toEqual(idle);
    expect(plain(turn.answer.text)).toContain("préautorisation");
  });
});

describe("unknown question", () => {
  it("says so, and passes the question to WhatsApp", () => {
    const { answer, state } = respond(idle, "Acceptez-vous les chiens ?");
    expect(state).toEqual(idle);
    expect(answer.text).toEqual([
      "Je n'ai pas la réponse à cette question. L'agence peut vous répondre sur WhatsApp.",
    ]);
    const url = new URL(answer.links?.[0]?.href ?? "");
    expect(url.searchParams.get("text")).toContain("Acceptez-vous les chiens ?");
    expect(answer.choices).toEqual(mainChoices);
  });
  it.each(["Avez-vous une Ferrari ?", "météo demain", "azerty", "BMW X5"])("%s", (text) => {
    expect(respond(idle, text).answer.text[0]).toMatch(/pas la réponse/);
  });
});
