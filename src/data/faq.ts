import { site } from "@/config/site";
import { getPlace } from "@/lib/booking";
import { cheapest, fleet, formatPrice } from "@/lib/fleet";

const automatic = fleet.filter((car) => car.gearbox === "automatique").length;
const seven = fleet.filter((car) => car.seats >= 7).length;
const { excess, driver } = site;
const fee = (id: Parameters<typeof getPlace>[0]) => formatPrice(getPlace(id).fee ?? 0);

/** Shared by the pages and the chatbot, so an answer is never written twice. */
export const facts = {
  included:
    "L'assurance tous risques, le kilométrage illimité et l'assistance 24h/24 sont inclus. Le carburant, les péages et un conducteur additionnel ne le sont pas.",
  driver: `Le conducteur doit avoir ${driver.age} ans ou plus, et un permis depuis ${driver.licenceYears} ans au moins.`,
  documents: "Votre permis de conduire, et votre carte nationale (CIN) ou votre passeport.",
  excess: `La franchise est de ${formatPrice(excess.economy)} pour une voiture économique, ${formatPrice(excess.large)} pour un grand véhicule, et à partir de ${formatPrice(excess.luxury)} pour une voiture de luxe.`,
  deposit:
    "La caution est une préautorisation sur votre carte. Son montant vous est donné avant la confirmation. La location sans caution est réservée aux clients fidèles.",
  cancellation: `Pour modifier ou annuler, prévenez l'agence ${site.cancellation}.`,
  airport: `Oui. Nous livrons la voiture à l'aéroport Mohammed\u00a0V pour ${fee("aeroport")}. Indiquez votre numéro de vol dans la demande.`,
  oneDay:
    "Oui, la durée minimum est d'un jour. Chaque période de 24 heures commencée compte pour un jour.",
  automatic: `Oui, ${automatic} de nos ${fleet.length} voitures ont une boîte automatique.`,
  price: `Nos voitures sont proposées dès ${formatPrice(cheapest().pricePerDay)} par jour. Le tarif est dégressif à la semaine et au mois. L'agence confirme toujours le prix final.`,
  hours: `L'agence est ouverte du lundi au samedi, de ${site.hours.text}. Elle est fermée le dimanche. L'assistance répond 24h/24 pendant votre location.`,
};

export interface FaqItem {
  question: string;
  answer: string;
}

const items = {
  price: { question: "Combien coûte une location\u00a0?", answer: facts.price },
  included: { question: "Que comprend le prix affiché\u00a0?", answer: facts.included },
  documents: {
    question: "Quels documents faut-il\u00a0?",
    answer: `${facts.documents} ${facts.driver}`,
  },
  deposit: { question: "Comment fonctionne la caution\u00a0?", answer: facts.deposit },
  excess: {
    question: "Que se passe-t-il en cas d'accident\u00a0?",
    answer: `L'assurance tous risques est comprise. La franchise est la part qui peut rester à votre charge en cas de dommage. ${facts.excess}`,
  },
  airport: { question: "Livrez-vous à l'aéroport\u00a0?", answer: facts.airport },
  cities: {
    question: "Livrez-vous dans d'autres villes\u00a0?",
    answer: `Oui. La livraison coûte ${fee("rabat")} à Rabat, ${fee("marrakech")} à Marrakech, et ${fee("tanger")} à Tanger et dans les autres villes. À Casablanca, l'agence vous confirme le tarif selon votre adresse.`,
  },
  oneDay: { question: "Puis-je louer pour une seule journée\u00a0?", answer: facts.oneDay },
  long: {
    question: "Le prix baisse-t-il si je loue plus longtemps\u00a0?",
    answer:
      "Oui, le tarif est dégressif à la semaine et au mois. Les prix du site sont des prix par jour\u00a0: envoyez vos dates et l'agence calcule le tarif réduit.",
  },
  automatic: { question: "Avez-vous des voitures automatiques\u00a0?", answer: facts.automatic },
  seats: {
    question: "Avez-vous des voitures de 7 places ou plus\u00a0?",
    answer: `Oui, ${seven} modèles, du Dacia Jogger au Fiat Scudo de 9 places. Le filtre « 7 et plus » de la page Nos voitures les affiche tous.`,
  },
  model: {
    question: "Vais-je recevoir exactement la voiture de la photo\u00a0?",
    answer:
      "Vous recevez le modèle choisi ou un modèle équivalent. L'agence vous précise la voiture disponible en confirmant votre demande, avant que vous vous engagiez.",
  },
  cancellation: {
    question: "Puis-je modifier ou annuler\u00a0?",
    answer: `Oui. ${facts.cancellation} Vous pouvez écrire sur WhatsApp ou appeler.`,
  },
  hours: { question: "Quand l'agence est-elle ouverte\u00a0?", answer: facts.hours },
} satisfies Record<string, FaqItem>;

export type FaqId = keyof typeof items;
export const pickFaq = (...ids: FaqId[]): FaqItem[] => ids.map((id) => items[id]);

export const homeFaq = pickFaq(
  "price",
  "included",
  "documents",
  "deposit",
  "excess",
  "model",
  "airport",
  "cancellation",
);
