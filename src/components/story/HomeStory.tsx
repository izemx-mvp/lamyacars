import { Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  Gauge,
  LifeBuoy,
  Luggage,
  type LucideIcon,
  Plane,
  Settings2,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import { places } from "@/lib/booking";
import {
  carImage,
  carName,
  CLIO,
  fleet,
  FORMENTOR,
  formatPrice,
  getCar,
  RANGE_ROVER,
  SCUDO,
  type Car,
} from "@/lib/fleet";
import { carsOf, groups, groupSearch, startingPrice } from "@/lib/groups";
import type { Stage } from "@/stage";
import { goToBooking } from "./scroll";

type StageModule = typeof import("@/stage");

const NOTE = "Modèle ou équivalent. Image non contractuelle.";
const rangeRover = getCar(RANGE_ROVER);
const formentor = getCar(FORMENTOR);
const scudo = getCar(SCUDO);
const clio = getCar(CLIO);
const group = (id: (typeof groups)[number]["id"]) => groups.find((item) => item.id === id)!;

/** Only in the version without animation: one photograph per text. */
function StillPicture({ car, end = false }: { car: string; end?: boolean }) {
  const name = `/sequence/${car}/${end ? "end" : "poster"}`;
  return (
    <picture className="beat-still">
      <source media="(max-aspect-ratio: 1/1)" srcSet={`${name}-m.webp`} />
      <img src={`${name}-d.webp`} alt="" width={1600} height={900} loading="lazy" />
    </picture>
  );
}

interface Fact {
  icon: LucideIcon;
  label: string;
  value: string;
}

const airportFee = places.find((place) => place.id === "aeroport")?.fee ?? 0;

/** What a visitor asks about a car. The first three are the ones kept on phones. */
const factsOf = (car: Car): Fact[] => [
  { icon: Users, label: "Places", value: String(car.seats) },
  ...(car.bags ? [{ icon: Luggage, label: "Bagages", value: String(car.bags) }] : []),
  {
    icon: Settings2,
    label: "Boîte",
    value: car.gearbox === "automatique" ? "Automatique" : "Manuelle",
  },
  { icon: ShieldCheck, label: "Assurance", value: "Tous risques" },
  { icon: Gauge, label: "Kilométrage", value: "Illimité" },
  { icon: Plane, label: "Livraison aéroport", value: formatPrice(airportFee) },
];

const included: Fact[] = [
  { icon: Gauge, label: "Kilométrage illimité", value: "Le prix ne change pas avec la distance." },
  { icon: LifeBuoy, label: "Assistance 24h/24", value: "Pendant toute la location." },
  { icon: ShieldCheck, label: "Franchise connue", value: "Écrite par type de voiture." },
  { icon: BadgeCheck, label: "Prix confirmé", value: "Avant votre accord, jamais au comptoir." },
];

function Facts({ facts, stacked = false }: { facts: Fact[]; stacked?: boolean }) {
  return (
    <ul className="beat-panel" data-stacked={stacked || undefined}>
      {facts.map(({ icon: Icon, label, value }) => (
        <li key={label} className="beat-row">
          <Icon size={20} strokeWidth={1.6} className="beat-icon" aria-hidden="true" />
          <span className="beat-label">{label}</span>
          <span className="beat-value">{value}</span>
        </li>
      ))}
    </ul>
  );
}

/** The four families and their first price, on the opening screen. */
function Families() {
  return (
    <ul className="beat-panel beat-families">
      {groups.map((item) => (
        <li key={item.id}>
          <Link to="/nos-voitures/" search={groupSearch(item)} className="beat-row">
            <span className="beat-label">{item.title}</span>
            <span className="beat-value">dès {formatPrice(startingPrice(item))}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** A few cars of the family, with their photo and price. */
function Models({ slugs }: { slugs: string[] }) {
  return (
    <ul className="beat-panel beat-models">
      {slugs.map(getCar).map((car) => (
        <li key={car.slug}>
          <Link to="/car/$slug/" params={{ slug: car.slug }} className="beat-row">
            <img
              src={carImage(car, 480)}
              alt=""
              width={480}
              height={320}
              loading="lazy"
              className="beat-thumb"
            />
            <span className="beat-label">{carName(car)}</span>
            <span className="beat-value">{formatPrice(car.pricePerDay)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The family of cars: how many, and from which price. */
function FamilyFoot({ id, children }: { id: Parameters<typeof group>[0]; children: ReactNode }) {
  const count = carsOf(group(id)).length;
  return (
    <div className="beat-foot">
      <p>
        {children}
        <strong className="price">
          {count} véhicules, dès {formatPrice(startingPrice(group(id)))} par jour
        </strong>
      </p>
      <div className="beat-actions beat-more">
        <Link to="/nos-voitures/" search={groupSearch(group(id))} className="btn btn-line">
          Voir les {count} véhicules
        </Link>
      </div>
    </div>
  );
}

function CarFoot({ car }: { car: Car }) {
  return (
    <div className="beat-foot">
      <p className="beat-price price">
        À partir de <strong>{formatPrice(car.pricePerDay)}</strong> par jour
      </p>
      <p className="beat-note">{NOTE}</p>
      <div className="beat-actions beat-more">
        <Link to="/car/$slug/" params={{ slug: car.slug }} className="btn btn-line">
          Voir cette voiture
        </Link>
      </div>
    </div>
  );
}

/** The scroll story. React renders the text and mounts the stage, nothing more. */
export function HomeStory({ booking }: { booking: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const section = root.current;
    if (!section || !html.hasAttribute("data-motion")) return;
    const track = section.querySelector<HTMLElement>(".story-track")!;
    const scene = section.querySelector<HTMLElement>(".story-canvas")!;
    const card = section.querySelector<HTMLElement>(".story-booking-card")!;
    const skip = section.querySelector<HTMLElement>(".story-skip")!;

    let disposed = false;
    let cleanup = () => {};

    // The skip link sits on the left of a phone and on the right of a wide screen, so the light
    // reaches it at a different moment.
    const portrait = window.matchMedia("(max-aspect-ratio: 1/1)").matches;

    const onProgress = (progress: number, { SCENES: scenes, isInside }: StageModule) => {
      const inside = isInside(progress);
      const toneAt = (reach: number) => {
        let tone: "dark" | "light" = "dark";
        for (const scene of scenes) {
          const [from, to] = scene.enter;
          if (progress >= from + (to - from) * reach) tone = scene.tone;
        }
        return tone;
      };
      const past = track.getBoundingClientRect().bottom < 80;
      // The menu keeps its dark background inside a car, and while part of the screen is light.
      const next = past
        ? "off"
        : inside || toneAt(0) === "light" || toneAt(1) === "light"
          ? "light"
          : "dark";
      if (html.dataset["story"] !== next) html.dataset["story"] = next;
      const open = String(progress >= 0.955);
      if (card.dataset["open"] !== open) card.dataset["open"] = open;
      skip.dataset["light"] = String(!inside && toneAt(portrait ? 0.16 : 0.9) === "light");
      const hideSkip = progress > 0.935;
      skip.style.opacity = hideSkip ? "0" : "";
      skip.style.visibility = hideSkip ? "hidden" : "";
    };

    const start = async () => {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }, stageModule] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("lenis"),
        import("@/stage"),
      ]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const beats = [...section.querySelectorAll<HTMLElement>(".beat")].map((element) => ({
        element,
        from: Number(element.dataset["from"]),
        // On portrait screens the booking form comes after the scene: keep the last text.
        to: portrait && element.dataset["last"] ? 2 : Number(element.dataset["to"]),
      }));
      const update = (progress: number) => onProgress(progress, stageModule);
      const stage: Stage = stageModule.createStage(scene, {
        beats,
        makeRoom: true,
        onProgress: update,
        onError: () => {
          cleanup();
          html.removeAttribute("data-motion");
        },
      });
      const lenis = new Lenis({ lerp: 0.12 });
      const raf = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      const state = { progress: 0 };
      const tween = gsap.to(state, {
        progress: 1,
        ease: "none",
        onUpdate: () => stage.setProgress(state.progress),
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
        },
      });
      const onScroll = () => update(state.progress);
      window.addEventListener("scroll", onScroll, { passive: true });
      update(0);

      cleanup = () => {
        cleanup = () => {};
        window.removeEventListener("scroll", onScroll);
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.ticker.remove(raf);
        lenis.destroy();
        stage.dispose();
        delete html.dataset["story"];
      };
    };

    // The poster and the text come first: load the scene when the page is idle, or on first use.
    let started = false;
    const launch = () => {
      if (started) return;
      started = true;
      start().catch(() => html.removeAttribute("data-motion"));
    };
    const idle = window.setTimeout(launch, document.readyState === "complete" ? 0 : 900);
    window.addEventListener("scroll", launch, { once: true, passive: true });

    return () => {
      disposed = true;
      window.clearTimeout(idle);
      window.removeEventListener("scroll", launch);
      cleanup();
    };
  }, []);

  return (
    <section ref={root} className="story on-dark" aria-label="Présentation">
      <div className="story-track">
        <div className="story-pin">
          <div className="story-scene" aria-hidden="true">
            <picture>
              <source
                media="(max-aspect-ratio: 1/1)"
                srcSet="/sequence/range-rover/poster-m.webp"
              />
              <img
                className="story-poster"
                src="/sequence/range-rover/poster-d.webp"
                alt=""
                fetchPriority="high"
              />
            </picture>
            <div className="story-canvas absolute inset-0" />
            <div className="story-dark" />
            <svg className="story-streak" viewBox="0 0 1000 1000" preserveAspectRatio="none">
              <defs>
                <linearGradient id="streak" gradientUnits="userSpaceOnUse" x1="0" x2="1000">
                  <stop offset="0" stopColor="#0095D9" />
                  <stop offset="1" stopColor="#9BDDFB" />
                </linearGradient>
              </defs>
              <path pathLength="1" d="M-20 340C240 150 620 130 1020 330" />
            </svg>
          </div>

          <div className="beat" data-first data-from="-1" data-to="0.04">
            <StillPicture car="range-rover" />
            <h1 className="beat-title">Location de voitures de luxe à Casablanca</h1>
            <Families />
            <div className="beat-foot">
              <p>
                Du Range Rover Sport à la citadine, livré chez vous ou à l'aéroport Mohammed
                {"\u00a0"}V.
              </p>
              <div className="beat-actions">
                <button type="button" className="btn btn-primary" onClick={goToBooking}>
                  Réserver
                </button>
                <Link to="/nos-voitures/" className="btn btn-line">
                  Voir les {fleet.length} voitures
                </Link>
              </div>
            </div>
          </div>

          <div className="beat" data-from="0.052" data-to="0.108">
            <h2 className="beat-title car-name">{carName(rangeRover)}</h2>
            <Facts facts={factsOf(rangeRover)} />
            <CarFoot car={rangeRover} />
          </div>

          <div className="beat" data-from="0.12" data-to="0.182">
            <h2 className="beat-title">Assurance tous risques incluse</h2>
            <Facts facts={included} stacked />
            <div className="beat-foot">
              <p>Compris dans chaque location, de la citadine au Range Rover.</p>
            </div>
          </div>

          <div className="beat" data-light data-from="0.222" data-to="0.275">
            <StillPicture car="cupra-formentor" />
            <h2 className="beat-title">SUV et 4x4</h2>
            <Models
              slugs={[
                "location-nissan-qashqai-casablanca",
                "location-renault-arkana-casablanca",
                "location-volkswagen-t-roc-casablanca",
                "location-toyota-yaris-cross-casablanca",
              ]}
            />
            <FamilyFoot id="suv">
              Une position haute, pour la ville, l'autoroute et les longs week-ends.
            </FamilyFoot>
          </div>

          <div className="beat" data-light data-from="0.287" data-to="0.345">
            <h2 className="beat-title car-name">{carName(formentor)}</h2>
            <Facts facts={factsOf(formentor)} />
            <CarFoot car={formentor} />
          </div>

          <div className="beat" data-from="0.522" data-to="0.573">
            <StillPicture car="fiat-scudo" end />
            <h2 className="beat-title">Familiales et utilitaires</h2>
            <Models
              slugs={[
                "location-kia-carnival-casablanca",
                "location-kia-carens-casablanca",
                "location-dacia-jogger-casablanca",
                "location-renault-express-casablanca",
              ]}
            />
            <FamilyFoot id="utilitaires">
              De 5 à 9 places, pour partir à plusieurs ou charger du matériel.
            </FamilyFoot>
          </div>

          <div className="beat" data-from="0.585" data-to="0.645">
            <h2 className="beat-title car-name">{carName(scudo)}</h2>
            <Facts facts={factsOf(scudo)} />
            <CarFoot car={scudo} />
          </div>

          <div className="beat" data-light data-from="0.838" data-to="0.884">
            <StillPicture car="clio" />
            <h2 className="beat-title">Et pour tous les jours</h2>
            <Models
              slugs={[
                "kia-picanto",
                "location-peugeot-208-casablanca",
                "location-fiat-500-casablanca",
                "location-volkswagen-golf-8-casablanca",
              ]}
            />
            <FamilyFoot id="compactes">Des compactes faciles à vivre à Casablanca.</FamilyFoot>
          </div>

          <div className="beat" data-light data-last="true" data-from="0.896" data-to="0.944">
            <h2 className="beat-title car-name">{carName(clio)}</h2>
            <Facts facts={factsOf(clio)} />
            <CarFoot car={clio} />
          </div>

          <a href="#suite" className="story-skip">
            Passer l'animation
          </a>
        </div>
      </div>

      <div className="story-booking">
        <div className="story-booking-pin">
          <div className="story-booking-card" data-lenis-prevent>
            {booking}
          </div>
        </div>
      </div>
    </section>
  );
}
