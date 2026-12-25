import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Photo } from "@/components/content/Photo";
import { LightTrail } from "./LightTrail";

/** Opening of every inner page: a photograph, the title, and the facts people look for first. */
export function PageHero({
  title,
  photo,
  position = "50% 50%",
  children,
  facts,
  aside,
}: {
  title: string;
  photo: string;
  /** `object-position` of the photograph. */
  position?: string;
  children: ReactNode;
  facts?: readonly (readonly [label: string, value: ReactNode])[];
  /** A form, shown next to the title on wide screens and after it on phones. */
  aside?: ReactNode;
}) {
  return (
    <div className={`hero on-dark ${aside ? "hero-form" : ""}`}>
      <div className="hero-photo" style={{ "--position": position } as React.CSSProperties}>
        <Photo name={photo} eager />
      </div>
      <LightTrail />
      <div className="shell hero-grid">
        <div className="hero-text">
          <nav aria-label="Fil d'Ariane" className="crumbs">
            <Link to="/">Accueil</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{title}</span>
          </nav>
          <h1 className="title-hero">{title}</h1>
          <div className="lead mt-5">{children}</div>
        </div>
        {facts && (
          <dl className="hero-facts">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd className="price">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {aside && <div className="hero-aside form-card">{aside}</div>}
      </div>
    </div>
  );
}
