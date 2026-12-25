import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Rotate3d } from "lucide-react";
import { useState } from "react";

import { BookingForm } from "@/components/booking/BookingForm";
import { Checks } from "@/components/content/Checks";
import { FaqList } from "@/components/content/FaqList";
import { DeliveryTable, ExcessTiers } from "@/components/content/Tables";
import { CarPhoto, CarSpecs, CarTile } from "@/components/fleet/CarTile";
import { TurntableViewer } from "@/components/fleet/TurntableViewer";
import { goToBooking } from "@/components/story/scroll";
import { site } from "@/config/site";
import { facts, pickFaq } from "@/data/faq";
import { estimate } from "@/lib/booking";
import {
  carImage,
  carName,
  carSummary,
  categories,
  findCar,
  fleet,
  formatPrice,
  similarCars,
  specs,
  studioViews,
  turntables,
} from "@/lib/fleet";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/car/$slug")({
  loader: ({ params }) => {
    const car = findCar(params.slug);
    if (!car) throw notFound();
    return { car };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { car } = loaderData;
    return pageHead(
      `Location ${carName(car)} à Casablanca`,
      `Louez ${carName(car)} à Casablanca dès ${formatPrice(car.pricePerDay)} par jour : ${specs(car)}. Assurance tous risques et kilométrage illimité inclus.`,
      carImage(car, 960),
    );
  },
  notFoundComponent: UnknownCar,
  component: CarPage,
});

function UnknownCar() {
  return (
    <div className="shell flex min-h-[80svh] flex-col justify-center pt-[calc(var(--header)+40px)] pb-20">
      <h1 className="title-hero max-w-[18ch]">Cette voiture n'est pas dans notre flotte</h1>
      <p className="lead mt-5">
        Le lien est peut-être ancien. Nous avons {fleet.length} voitures à vous proposer.
      </p>
      <div className="mt-8">
        <Link to="/nos-voitures/" className="btn btn-primary">
          Voir les {fleet.length} voitures
        </Link>
      </div>
    </div>
  );
}

function CarPage() {
  const { car } = Route.useLoaderData();
  // A new key resets the form and the viewer when moving from one car to another.
  return <CarDetails key={car.slug} slug={car.slug} />;
}

const durations = [1, 3, 5];

function CarDetails({ slug }: { slug: string }) {
  const { car } = Route.useLoaderData();
  const [turning, setTurning] = useState(false);
  const frames = turntables[slug];
  const name = carName(car);
  const category = categories.find((item) => item.id === car.category)!;

  return (
    <>
      <div className="car-page">
        <div className="car-main">
          <div className="car-stage">
            <nav aria-label="Fil d'Ariane" className="crumbs crumbs-light">
              <Link to="/nos-voitures/">Nos voitures</Link>
              <span aria-hidden="true">/</span>
              <Link to="/nos-voitures/" search={{ categorie: car.category }}>
                {category.plural}
              </Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{car.model}</span>
            </nav>
            <h1 className="title-hero car-name mt-4">{name}</h1>
            <p className="lead mt-3 text-slate">{carSummary(car)}</p>
            <div className="car-photo">
              {turning && frames ? (
                <TurntableViewer baseUrl={frames} name={name} />
              ) : (
                <CarPhoto
                  car={car}
                  eager
                  sizes="(min-width: 1024px) 62vw, 100vw"
                  className="aspect-video h-auto w-full object-contain mix-blend-multiply"
                />
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <CarSpecs car={car} className="specs-large" />
              {frames && (
                <button
                  type="button"
                  className="btn btn-line"
                  onClick={() => setTurning((value) => !value)}
                >
                  <Rotate3d size={20} aria-hidden="true" />
                  {turning ? "Revenir à la photo" : "Voir sous tous les angles"}
                </button>
              )}
            </div>
          </div>
        </div>

        <aside className="car-aside" aria-label="Réservation">
          <div className="form-card">
            <p className="price form-price">
              <strong>{formatPrice(car.pricePerDay)}</strong> par jour
            </p>
            <BookingForm title="Réserver cette voiture" car={car.slug} />
          </div>
        </aside>

        <div className="car-sections">
          {studioViews[slug] && (
            <ul className="grid gap-4 sm:grid-cols-2">
              {studioViews[slug].map((view) => (
                <li key={view.name}>
                  <img
                    src={`/studio/${view.name}-1200.webp`}
                    srcSet={`/studio/${view.name}-640.webp 640w, /studio/${view.name}-1200.webp 1200w`}
                    sizes="(min-width: 1024px) 32vw, (min-width: 640px) 46vw, 92vw"
                    width={1200}
                    height={720}
                    alt={view.alt}
                    loading="lazy"
                    className="h-auto w-full"
                  />
                </li>
              ))}
            </ul>
          )}

          <section aria-labelledby="compris">
            <h2 id="compris" className="title-2">
              Ce que comprend le prix
            </h2>
            <div className="mt-6 grid gap-x-12 gap-y-8 sm:grid-cols-2">
              <div>
                <h3 className="font-semibold [font-stretch:100%]">Compris</h3>
                <Checks items={site.included} />
              </div>
              <div>
                <h3 className="font-semibold [font-stretch:100%]">Non compris</h3>
                <Checks items={site.notIncluded} no />
              </div>
            </div>
          </section>

          <section aria-labelledby="duree">
            <h2 id="duree" className="title-2">
              Combien pour votre séjour
            </h2>
            <table className="fees mt-6">
              <caption className="sr-only">Prix de {name} selon la durée</caption>
              <tbody>
                {durations.map((days) => (
                  <tr key={days}>
                    <th scope="row">
                      {days} jour{days > 1 ? "s" : ""}
                    </th>
                    <td className="price">
                      {formatPrice(
                        estimate({ pricePerDay: car.pricePerDay, days, place: "agence" }).total,
                      )}
                    </td>
                  </tr>
                ))}
                <tr>
                  <th scope="row">Une semaine, un mois ou plus</th>
                  <td>Tarif dégressif, sur demande</td>
                </tr>
              </tbody>
            </table>
            <p className="mt-4 text-[15px] text-slate">
              Départ de l'agence. L'agence confirme le prix final.
            </p>
          </section>

          <section aria-labelledby="conducteur">
            <h2 id="conducteur" className="title-2">
              Conducteur, caution et franchise
            </h2>
            <div className="measure mt-5 grid gap-3 text-slate">
              <p>{facts.driver}</p>
              <p>Documents à présenter : {site.documents.toLowerCase().replace("cin", "CIN")}.</p>
              <p>{facts.deposit}</p>
            </div>
            <ExcessTiers />
            <p className="mt-4 text-[15px] text-slate">
              Montant de la franchise par type de voiture. L'agence vous confirme celui de{" "}
              <span className="car-name">{car.model}</span>.
            </p>
          </section>

          <section aria-labelledby="livraison-voiture">
            <h2 id="livraison-voiture" className="title-2">
              Où prendre la voiture
            </h2>
            <div className="mt-6">
              <DeliveryTable />
            </div>
          </section>

          <section aria-labelledby="questions-voiture">
            <h2 id="questions-voiture" className="title-2">
              Questions fréquentes
            </h2>
            <div className="mt-6">
              <FaqList items={pickFaq("model", "excess", "cancellation", "long")} />
            </div>
          </section>
        </div>
      </div>

      <section aria-labelledby="proches" className="section bg-studio">
        <div className="shell">
          <div className="section-head">
            <h2 id="proches" className="title-1">
              Dans le même esprit
            </h2>
            <p className="lead">Des voitures de la même catégorie, à un prix proche.</p>
          </div>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similarCars(car).map((item) => (
              <li key={item.slug}>
                <CarTile
                  car={item}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="buy-bar on-dark fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 bg-asphalt px-6 py-3 text-white lg:hidden">
        <p className="price leading-tight font-bold">
          {formatPrice(car.pricePerDay)}
          <span className="block text-sm font-normal text-mist">par jour</span>
        </p>
        <button type="button" className="btn btn-primary" onClick={goToBooking}>
          Réserver
        </button>
      </div>
    </>
  );
}
