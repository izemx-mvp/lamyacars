/**
 * The guided assistant. No AI and no network: every answer is written here, or calculated from
 * the fleet, the agency facts and the booking rules.
 */
import { site, whatsappLink } from "@/config/site";
import {
  type Choice,
  categoryChoice,
  choiceLabel,
  DISCLAIMER,
  estimate,
  estimateMessage,
  feeText,
  type PlaceId,
  places,
  resolveChoice,
} from "@/lib/booking";
import {
  type Car,
  type Category,
  carName,
  categories,
  categoryLabel,
  fleet,
  formatPrice,
  type Gearbox,
} from "@/lib/fleet";
import { facts } from "./faq";

// -------------------------------------------------------------------- conversation model

export interface QuickChoice {
  label: string;
  value: string;
}

export interface ChatLink {
  label: string;
  href: string;
  kind: "whatsapp" | "phone" | "external" | "page";
}

export interface Answer {
  /** Each entry is one paragraph. */
  text: string[];
  /** Slugs, shown as small cards. */
  cars?: string[];
  links?: ChatLink[];
  choices?: QuickChoice[];
}

export type ChatState =
  | { flow: "idle" }
  | { flow: "find"; step: "type" }
  | { flow: "find"; step: "gearbox"; type: Category }
  | { flow: "find"; step: "price"; type: Category; gearbox: Gearbox | null }
  | { flow: "estimate"; step: "choice" }
  | { flow: "estimate"; step: "days"; choice: Choice }
  | { flow: "estimate"; step: "place"; choice: Choice; days: number };

export interface Turn {
  state: ChatState;
  answer: Answer;
}

export const idle: ChatState = { flow: "idle" };

export const mainChoices: QuickChoice[] = [
  { label: "Trouver une voiture", value: "menu:find" },
  { label: "Estimer un prix", value: "menu:estimate" },
  { label: "Livraison et aéroport", value: "menu:delivery" },
  { label: "Documents et conditions", value: "menu:conditions" },
  { label: "Horaires et adresse", value: "menu:hours" },
  { label: "Parler à l'agence", value: "menu:contact" },
];

export const welcome: Answer = {
  text: [
    "Bonjour, je suis l'assistant Lamyacars. Je réponds automatiquement aux questions les plus fréquentes. Que cherchez-vous ?",
  ],
  choices: mainChoices,
};

const phoneLink: ChatLink = {
  label: `Appeler le ${site.phone.display}`,
  href: site.phone.href,
  kind: "phone",
};
const whatsapp = (message: string, label = "Écrire sur WhatsApp"): ChatLink => ({
  label,
  href: whatsappLink(message),
  kind: "whatsapp",
});
const conditionsPage: ChatLink = {
  label: "Toutes les conditions",
  href: "/conditions-de-location/",
  kind: "page",
};

const say = (answer: Answer, state: ChatState = idle): Turn => ({ state, answer });
/** After a complete answer, the main choices come back. */
const done = (answer: Answer): Turn => say({ choices: mainChoices, ...answer });

// -------------------------------------------------------------------- text matching

/** Lower case, no accents, single spaces. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Number of typing mistakes between two words. Two swapped letters count as one. */
function distance(a: string, b: string): number {
  let before: number[] = [];
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(
        (row[j] ?? 0) + 1,
        (next[j - 1] ?? 0) + 1,
        (row[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        next[j] = Math.min(next[j] ?? 0, (before[j - 2] ?? 0) + 1);
      }
    }
    before = row;
    row = next;
  }
  return row[b.length] ?? 0;
}

/** Equal words, a plural, or a small spelling mistake in a long enough word. */
function sameWord(typed: string, word: string): boolean {
  if (typed === word || typed === `${word}s`) return true;
  if (/\d/.test(word) || word.length < 5 || typed.length < 4) return false;
  return distance(typed, word) <= (word.length >= 8 ? 2 : 1);
}

function hasPhrase(words: string[], phrase: string): boolean {
  const parts = phrase.split(" ");
  return words.some((_, start) =>
    parts.every((part, i) => {
      const word = words[start + i];
      return word !== undefined && sameWord(word, part);
    }),
  );
}

type Topic =
  | "price"
  | "deposit"
  | "documents"
  | "insurance"
  | "delivery"
  | "hours"
  | "cancellation"
  | "duration"
  | "monthly"
  | "contact"
  | "included"
  | "hello"
  | "thanks";

/** Most precise topics first: the first match wins. */
const topics: [Topic, string[]][] = [
  ["deposit", ["caution", "cotion", "depot", "garantie", "preautorisation", "empreinte"]],
  ["insurance", ["assurance", "assurence", "franchise", "accident", "tous risques"]],
  [
    "included",
    [
      "kilometrage",
      "kilometre",
      "km",
      "illimite",
      "inclus",
      "compris",
      "carburant",
      "essence",
      "peage",
      "assistance",
      "panne",
    ],
  ],
  ["cancellation", ["annuler", "annulation", "modifier", "modification", "reporter"]],
  [
    "documents",
    [
      "permis",
      "permi",
      "document",
      "papier",
      "passeport",
      "cin",
      "carte nationale",
      "age",
      "ans",
      "conditions",
    ],
  ],
  ["monthly", ["longue duree", "mois", "mensuel", "devis"]],
  [
    "delivery",
    [
      "aeroport",
      "aeropor",
      "airport",
      "vol",
      "livraison",
      "livrer",
      "livrez",
      "rabat",
      "marrakech",
      "tanger",
    ],
  ],
  [
    "hours",
    [
      "dimanche",
      "samedi",
      "horaire",
      "heure",
      "ouvert",
      "ouverture",
      "ferme",
      "adresse",
      "itineraire",
      "ou etes vous",
      "situe",
    ],
  ],
  ["duration", ["un jour", "1 jour", "une journee", "minimum"]],
  [
    "contact",
    [
      "telephone",
      "whatsapp",
      "appeler",
      "contact",
      "conseiller",
      "numero",
      "reserver",
      "reservation",
    ],
  ],
  [
    "price",
    [
      "prix",
      "pris",
      "tarif",
      "tariff",
      "combien",
      "cout",
      "coute",
      "estimation",
      "estimer",
      "cher",
    ],
  ],
  ["thanks", ["merci"]],
  ["hello", ["bonjour", "bonsoir", "salut", "salam"]],
];

export function matchTopic(text: string): Topic | null {
  const words = normalize(text).split(" ");
  return topics.find(([, keys]) => keys.some((key) => hasPhrase(words, key)))?.[0] ?? null;
}

/** Words that say nothing on their own: "sport" must not find the Range Rover Sport. */
const weak = new Set(["sport", "pro", "cross", "hybride", "sedan", "c", "t", "5", "8"]);
const currency = new Set(["dh", "dhs", "mad", "dirham", "dirhams", "euros"]);

/** Cars whose model is named in the text, the most precise first. */
export function findByModel(text: string): Car[] {
  const words = normalize(text)
    .split(" ")
    // "moins de 500 dh" is a price, not a Fiat 500.
    .filter((_, i, all) => !currency.has(all[i + 1] ?? ""));
  const scored = fleet
    .map((car) => {
      const tokens = normalize(car.model).split(" ");
      const keys = tokens.filter((token) => !weak.has(token));
      const found = keys.filter((key) => words.some((word) => sameWord(word, key))).length;
      const squashed = keys.length && words.includes(tokens.join("")) ? 1 : 0;
      const extra = tokens.filter((token) => weak.has(token) && words.includes(token)).length;
      const strong = Math.max(found, squashed);
      return {
        car,
        score: strong ? strong * 10 + extra : 0,
        coverage: strong / keys.length,
      };
    })
    .filter((item) => item.score > 0);
  const best = Math.max(0, ...scored.map((item) => item.score));
  return scored
    .filter((item) => item.score === best)
    .sort((a, b) => b.coverage - a.coverage || a.car.pricePerDay - b.car.pricePerDay)
    .map((item) => item.car);
}

const brandAliases: Record<string, string> = { vw: "Volkswagen", mercedes: "Mercedes-Benz" };

export function findByBrand(text: string): Car[] {
  const words = normalize(text).split(" ");
  const alias = Object.keys(brandAliases).find((key) => words.some((word) => sameWord(word, key)));
  return fleet
    .filter((car) =>
      alias ? car.brand === brandAliases[alias] : hasPhrase(words, normalize(car.brand)),
    )
    .sort((a, b) => a.pricePerDay - b.pricePerDay);
}

const categoryWords: [Category, string[]][] = [
  ["citadine", ["citadine", "petite voiture"]],
  ["berline", ["berline"]],
  ["suv", ["suv", "4x4", "crossover"]],
  ["familiale", ["familiale", "famille", "monospace", "minibus"]],
  ["luxe", ["luxe", "mariage", "haut de gamme"]],
];

export function matchCategory(text: string): Category | null {
  const words = normalize(text).split(" ");
  return categoryWords.find(([, keys]) => keys.some((key) => hasPhrase(words, key)))?.[0] ?? null;
}

export function matchGearbox(text: string): Gearbox | null {
  const words = normalize(text).split(" ");
  if (hasPhrase(words, "automatique") || hasPhrase(words, "auto")) return "automatique";
  return hasPhrase(words, "manuelle") || hasPhrase(words, "manuel") ? "manuelle" : null;
}

/** "7 places" and "9 personnes" ask for a large car. */
function matchSeats(text: string): number | null {
  const found = /\b(\d|sept|huit|neuf)\s+(?:place|personne|siege)/.exec(normalize(text));
  if (!found?.[1]) return null;
  return { sept: 7, huit: 8, neuf: 9 }[found[1]] ?? Number(found[1]);
}

const firstNumber = (text: string): number | null => {
  const found = /\d[\d\s.]*/.exec(text);
  const value = found ? Number(found[0].replace(/[\s.]/g, "")) : NaN;
  return value > 0 ? value : null;
};

function matchDays(text: string): number | null {
  const words = normalize(text);
  const count = firstNumber(words) ?? (/\bune?\b/.test(words) ? 1 : null);
  if (!count) return null;
  if (/semaine/.test(words)) return count * 7;
  if (/mois/.test(words)) return count * 30;
  return count <= 365 ? count : null;
}

function matchPlace(text: string): PlaceId | null {
  const words = normalize(text).split(" ");
  const keys: [PlaceId, string[]][] = [
    ["aeroport", ["aeroport", "aeropor", "mohammed v"]],
    ["rabat", ["rabat"]],
    ["marrakech", ["marrakech"]],
    ["tanger", ["tanger", "autre ville"]],
    ["agence", ["agence", "zerktouni"]],
    ["adresse", ["adresse", "domicile", "chez moi", "hotel", "casablanca"]],
  ];
  return keys.find(([, list]) => list.some((key) => hasPhrase(words, key)))?.[0] ?? null;
}

// -------------------------------------------------------------------- car search

export interface CarQuery {
  type: Category;
  gearbox: Gearbox | null;
  max: number | null;
}

/** Up to three real cars. `exact` is false when nothing matches and these are the closest. */
export function searchCars({ type, gearbox, max }: CarQuery): { exact: boolean; cars: Car[] } {
  const matches = fleet
    .filter(
      (car) =>
        car.category === type &&
        (!gearbox || car.gearbox === gearbox) &&
        (!max || car.pricePerDay <= max),
    )
    .sort((a, b) => a.pricePerDay - b.pricePerDay);
  if (matches.length) return { exact: true, cars: matches.slice(0, 3) };
  const gap = (car: Car) =>
    (car.category === type ? 0 : 1000) +
    (!gearbox || car.gearbox === gearbox ? 0 : 400) +
    (max ? Math.max(0, car.pricePerDay - max) : 0);
  return { exact: false, cars: [...fleet].sort((a, b) => gap(a) - gap(b)).slice(0, 3) };
}

const slugs = (cars: Car[]) => cars.slice(0, 3).map((car) => car.slug);
const fleetPage = (query: string, label = "Voir dans la flotte"): ChatLink => ({
  label,
  href: `/nos-voitures/${query}`,
  kind: "page",
});

// -------------------------------------------------------------------- guided flows

const askType = (): Turn =>
  say(
    {
      text: ["Quel type de voiture cherchez-vous ?"],
      choices: categories.map(({ id, label }) => ({ label, value: `type:${id}` })),
    },
    { flow: "find", step: "type" },
  );

const askGearbox = (type: Category): Turn =>
  say(
    {
      text: ["Quelle boîte de vitesses ?"],
      choices: [
        { label: "Automatique", value: "gearbox:automatique" },
        { label: "Manuelle", value: "gearbox:manuelle" },
        { label: "Peu importe", value: "gearbox:" },
      ],
    },
    { flow: "find", step: "gearbox", type },
  );

function askMax(type: Category, gearbox: Gearbox | null): Turn {
  const steps = type === "luxe" ? [1200, 1500, 2500] : [300, 500, 800];
  return say(
    {
      text: ["Quel prix maximum par jour ? Vous pouvez aussi écrire un montant."],
      choices: [
        ...steps.map((value) => ({ label: formatPrice(value), value: `max:${value}` })),
        { label: "Sans limite", value: "max:" },
      ],
    },
    { flow: "find", step: "price", type, gearbox },
  );
}

function showCars(query: CarQuery): Turn {
  const { exact, cars } = searchCars(query);
  const text = exact
    ? `Voici ${cars.length > 1 ? `${cars.length} voitures qui correspondent` : "la voiture qui correspond"}, au prix par jour.`
    : "Aucune voiture ne correspond exactement. Voici les plus proches.";
  return done({ text: [text], cars: slugs(cars) });
}

const askChoice = (
  text = "Quelle catégorie ? Vous pouvez aussi écrire un modèle, par exemple Clio.",
): Turn =>
  say(
    {
      text: [text],
      choices: categories.map(({ id, label }) => ({ label, value: categoryChoice(id) })),
    },
    { flow: "estimate", step: "choice" },
  );

const askDays = (choice: Choice): Turn =>
  say(
    {
      text: [`${choiceLabel(choice)}. Pour combien de jours ?`],
      choices: [1, 3, 7, 15, 30].map((days) => ({
        label: `${days} jour${days > 1 ? "s" : ""}`,
        value: `days:${days}`,
      })),
    },
    { flow: "estimate", step: "days", choice },
  );

const askPlace = (choice: Choice, days: number): Turn =>
  say(
    {
      text: ["Où souhaitez-vous recevoir la voiture ?"],
      choices: places.map(({ id, label }) => ({ label, value: `place:${id}` })),
    },
    { flow: "estimate", step: "place", choice, days },
  );

function showEstimate(choice: Choice, days: number, place: PlaceId): Turn {
  const resolved = resolveChoice(choice);
  if (!resolved) return askChoice();
  const price = estimate({
    pricePerDay: resolved.car.pricePerDay,
    days,
    place,
    from: resolved.category !== null,
  });
  return done({
    text: [`${choiceLabel(choice)}. ${price.headline}`, price.detail, DISCLAIMER],
    links: [whatsapp(estimateMessage(choice, days, place), "Envoyer sur WhatsApp")],
  });
}

// -------------------------------------------------------------------- answers

const deliveryAnswer = (): Turn =>
  done({
    text: [
      "Nous livrons la voiture aux tarifs suivants.",
      ...places.map(({ label, fee }) => `${label} : ${feeText(fee)}`),
    ],
    links: [
      {
        label: "Location à l'aéroport",
        href: "/location-voiture-aeroport-casablanca/",
        kind: "page",
      },
    ],
  });

const hoursAnswer = (): Turn =>
  done({
    text: [
      facts.hours,
      `${site.address.street}, ${site.address.district}, ${site.address.city} ${site.address.postalCode}.`,
    ],
    links: [{ label: "Itinéraire", href: site.links.directions, kind: "external" }],
  });

const contactAnswer = (): Turn =>
  done({
    text: ["L'agence vous répond sur WhatsApp ou par téléphone."],
    links: [whatsapp("Bonjour Lamyacars, j'ai une question."), phoneLink],
  });

function topicAnswer(topic: Topic): Turn {
  switch (topic) {
    case "price":
      return done({
        text: [facts.price, "Je peux estimer le prix de votre location."],
        choices: [{ label: "Estimer un prix", value: "menu:estimate" }, ...mainChoices.slice(0, 1)],
      });
    case "deposit":
      return done({ text: [facts.deposit, facts.excess], links: [conditionsPage] });
    case "documents":
      return done({ text: [facts.documents, facts.driver], links: [conditionsPage] });
    case "insurance":
      return done({
        text: ["L'assurance tous risques est incluse.", facts.excess],
        links: [conditionsPage],
      });
    case "included":
      return done({ text: [facts.included] });
    case "cancellation":
      return done({ text: [facts.cancellation], links: [conditionsPage] });
    case "duration":
      return done({ text: [facts.oneDay] });
    case "monthly":
      return done({
        text: ["Le tarif est dégressif à la semaine et au mois. L'agence prépare votre devis."],
        links: [
          {
            label: "Demander un devis au mois",
            href: "/location-voiture-longue-duree-casablanca/",
            kind: "page",
          },
        ],
      });
    case "delivery":
      return deliveryAnswer();
    case "hours":
      return hoursAnswer();
    case "contact":
      return contactAnswer();
    case "hello":
      return done({ text: ["Bonjour. Que cherchez-vous ?"] });
    case "thanks":
      return done({ text: ["Avec plaisir. Puis-je vous aider pour autre chose ?"] });
  }
}

export function unknownAnswer(question: string): Turn {
  return done({
    text: ["Je n'ai pas la réponse à cette question. L'agence peut vous répondre sur WhatsApp."],
    links: [whatsapp(`Bonjour Lamyacars, j'ai une question : ${question.trim()}`)],
  });
}

function menuAnswer(id: string): Turn {
  switch (id) {
    case "find":
      return askType();
    case "estimate":
      return askChoice();
    case "delivery":
      return deliveryAnswer();
    case "conditions":
      return done({
        text: [
          facts.driver,
          `Documents : ${facts.documents.charAt(0).toLowerCase()}${facts.documents.slice(1)}`,
          facts.included,
          facts.excess,
          facts.deposit,
          facts.cancellation,
        ],
        links: [conditionsPage],
      });
    case "hours":
      return hoursAnswer();
    default:
      return contactAnswer();
  }
}

/** Free text, outside a guided flow. */
function answerText(text: string): Turn {
  const topic = matchTopic(text);
  const models = findByModel(text);
  if (models.length) {
    const first = models[0] as Car;
    const intro =
      models.length > 1
        ? "Voici les modèles qui correspondent, au prix par jour."
        : `${carName(first)} : ${formatPrice(first.pricePerDay)} par jour.`;
    // "caution range rover": the topic is answered, and the car is shown.
    const extra = topic && !["price", "hello", "thanks", "contact"].includes(topic);
    const base = extra ? topicAnswer(topic).answer : null;
    return done({
      ...(base?.links ? { links: base.links } : {}),
      text: [...(base?.text ?? []), intro],
      cars: slugs(models),
    });
  }

  const seats = matchSeats(text);
  if (seats && seats > 5) {
    const cars = fleet
      .filter((car) => car.seats >= seats)
      .sort((a, b) => a.pricePerDay - b.pricePerDay);
    if (!cars.length) return unknownAnswer(text);
    return done({
      text: [`Voici nos voitures de ${seats} places et plus.`],
      cars: slugs(cars),
      links: [fleetPage("?places=7")],
    });
  }

  const brand = findByBrand(text);
  if (brand.length) {
    const name = (brand[0] as Car).brand;
    return done({
      text: [
        brand.length > 3
          ? `Nous avons ${brand.length} modèles ${name}. Voici les trois premiers prix.`
          : `Voici ${brand.length > 1 ? "nos modèles" : "notre modèle"} ${name}.`,
      ],
      cars: slugs(brand),
      ...(brand.length > 3
        ? { links: [fleetPage(`?marque=${encodeURIComponent(name)}`, `Tous les modèles ${name}`)] }
        : {}),
    });
  }

  const type = matchCategory(text);
  const gearbox = matchGearbox(text);
  if (type) {
    const { exact, cars } = searchCars({ type, gearbox, max: null });
    const label = `${categoryLabel(type)}${gearbox ? `, boîte ${gearbox}` : ""}`;
    return done({
      text: [
        exact ? `${label} : voici les premiers prix.` : "Voici les voitures les plus proches.",
      ],
      cars: slugs(cars),
      links: [fleetPage(`?categorie=${type}`)],
    });
  }
  if (topic) return topicAnswer(topic);
  if (gearbox) {
    const cars = fleet
      .filter((car) => car.gearbox === gearbox)
      .sort((a, b) => a.pricePerDay - b.pricePerDay);
    return done({
      text: [`${cars.length} de nos voitures ont une boîte ${gearbox}. Voici les premiers prix.`],
      cars: slugs(cars),
      links: [fleetPage(`?boite=${gearbox}`)],
    });
  }
  return unknownAnswer(text);
}

/** A typed answer inside a guided flow, or null when it is about something else. */
function answerStep(state: ChatState, text: string): Turn | null {
  if (state.flow === "find") {
    if (state.step === "type") {
      const type = matchCategory(text);
      return type && askGearbox(type);
    }
    if (state.step === "gearbox") {
      const gearbox = matchGearbox(text);
      if (gearbox) return askMax(state.type, gearbox);
      return /importe|egal|les deux/.test(normalize(text)) ? askMax(state.type, null) : null;
    }
    if (/sans|aucun|importe/.test(normalize(text))) return showCars({ ...state, max: null });
    const max = firstNumber(text);
    return max ? showCars({ ...state, max }) : null;
  }
  if (state.flow === "estimate") {
    if (state.step === "choice") {
      const models = findByModel(text);
      const cars = models.length ? models : findByBrand(text);
      if (cars.length === 1) return askDays((cars[0] as Car).slug);
      if (cars.length > 1) {
        return say(
          {
            text: ["Quel modèle ?"],
            choices: cars.map((car) => ({ label: carName(car), value: `car:${car.slug}` })),
          },
          state,
        );
      }
      const type = matchCategory(text);
      return type && askDays(categoryChoice(type));
    }
    if (state.step === "days") {
      const days = matchDays(text);
      return days ? askPlace(state.choice, days) : null;
    }
    const place = matchPlace(text);
    return place && showEstimate(state.choice, state.days, place);
  }
  return null;
}

/** A click on a quick choice. */
function answerChoice(state: ChatState, value: string): Turn | null {
  const [kind, rest = ""] = [
    value.slice(0, value.indexOf(":")),
    value.slice(value.indexOf(":") + 1),
  ];
  if (kind === "menu") return menuAnswer(rest);
  if (kind === "type") return askGearbox(rest as Category);
  if (kind === "cat") return askDays(value);
  if (kind === "car") return askDays(rest);
  if (kind === "gearbox" && state.flow === "find" && state.step === "gearbox") {
    return askMax(state.type, (rest || null) as Gearbox | null);
  }
  if (kind === "max" && state.flow === "find" && state.step === "price") {
    return showCars({ ...state, max: rest ? Number(rest) : null });
  }
  if (kind === "days" && state.flow === "estimate" && state.step === "days") {
    return askPlace(state.choice, Number(rest));
  }
  if (kind === "place" && state.flow === "estimate" && state.step === "place") {
    return showEstimate(state.choice, state.days, rest as PlaceId);
  }
  return null;
}

/** One step of the conversation. `value` is set for a quick choice, not for typed text. */
export function respond(state: ChatState, text: string, value?: string): Turn {
  if (value) return answerChoice(state, value) ?? answerText(text);
  return answerStep(state, text) ?? answerText(text);
}
