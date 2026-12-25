import { Link } from "@tanstack/react-router";
import { Cog, Luggage, Users } from "lucide-react";

import { type Car, carImage, carName, formatPrice } from "@/lib/fleet";

export function CarPhoto({
  car,
  sizes,
  eager = false,
  className,
}: {
  car: Car;
  sizes: string;
  eager?: boolean;
  className?: string;
}) {
  return (
    <img
      src={carImage(car, 960)}
      srcSet={`${carImage(car, 480)} 480w, ${carImage(car, 960)} 960w`}
      sizes={sizes}
      alt={carName(car)}
      width={960}
      height={540}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      decoding="async"
      draggable={false}
      className={className}
    />
  );
}

/** Seats, luggage and gearbox, each with its pictogram. */
export function CarSpecs({ car, className = "" }: { car: Car; className?: string }) {
  return (
    <ul className={`specs ${className}`}>
      <li>
        <Users size={17} aria-hidden="true" />
        {car.seats} places
      </li>
      {car.bags && (
        <li>
          <Luggage size={17} aria-hidden="true" />
          {car.bags} bagages
        </li>
      )}
      <li>
        <Cog size={17} aria-hidden="true" />
        {car.gearbox === "automatique" ? "Automatique" : "Manuelle"}
      </li>
    </ul>
  );
}

export function CarTile({
  car,
  sizes,
  eager = false,
  heading: Heading = "h3",
}: {
  car: Car;
  sizes: string;
  eager?: boolean;
  heading?: "h2" | "h3";
}) {
  return (
    <Link to="/car/$slug/" params={{ slug: car.slug }} className="tile" draggable={false}>
      <div className="tile-photo">
        <CarPhoto car={car} sizes={sizes} eager={eager} />
      </div>
      <div className="tile-text">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[15px] text-slate">{car.brand}</p>
            <Heading className="title-3 car-name mt-0.5">{car.model}</Heading>
          </div>
          <p className="price shrink-0 text-right leading-tight">
            <strong className="text-[20px]">{formatPrice(car.pricePerDay)}</strong>
            <span className="block text-[14px] text-slate">par jour</span>
          </p>
        </div>
        <CarSpecs car={car} className="mt-auto pt-5" />
      </div>
    </Link>
  );
}
