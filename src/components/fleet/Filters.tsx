import { useId, type ReactNode } from "react";

import { categories, formatPrice } from "@/lib/fleet";
import { brands, type FleetSearch, priceSteps, selectedCategories } from "@/lib/fleetFilters";

function Toggle({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className="chip">
      {children}
    </button>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="field-label mb-2.5">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

export function Filters({
  search,
  onChange,
}: {
  search: FleetSearch;
  onChange: (next: FleetSearch) => void;
}) {
  const id = useId();
  const selected = selectedCategories(search);
  const last = priceSteps.length - 1;
  const max = search.prixmax ?? Infinity;
  const step = Math.max(
    0,
    priceSteps.reduce((found, price, index) => (price <= max ? index : found), 0),
  );

  const set = <K extends keyof FleetSearch>(key: K, value: FleetSearch[K] | undefined) => {
    const next = { ...search };
    if (value === undefined) delete next[key];
    else next[key] = value;
    onChange(next);
  };

  return (
    <div className="grid gap-7">
      <Group label="Catégorie">
        {categories.map(({ id: category, label }) => (
          <Toggle
            key={category}
            active={selected.includes(category)}
            onClick={() => {
              const next = selected.includes(category)
                ? selected.filter((item) => item !== category)
                : [...selected, category];
              set("categorie", next.length ? next.join(".") : undefined);
            }}
          >
            {label}
          </Toggle>
        ))}
      </Group>
      <Group label="Boîte de vitesses">
        {(["manuelle", "automatique"] as const).map((value) => (
          <Toggle
            key={value}
            active={search.boite === value}
            onClick={() => set("boite", search.boite === value ? undefined : value)}
          >
            {value === "manuelle" ? "Manuelle" : "Automatique"}
          </Toggle>
        ))}
      </Group>
      <Group label="Places">
        {([5, 7] as const).map((value) => (
          <Toggle
            key={value}
            active={search.places === value}
            onClick={() => set("places", search.places === value ? undefined : value)}
          >
            {value === 7 ? "7 et plus" : "5"}
          </Toggle>
        ))}
      </Group>
      <div className="field">
        <label htmlFor={`${id}-brand`}>Marque</label>
        <select
          id={`${id}-brand`}
          className="input"
          value={search.marque ?? ""}
          onChange={(event) => set("marque", event.target.value || undefined)}
        >
          <option value="">Toutes les marques</option>
          {brands.map((brand) => (
            <option key={brand}>{brand}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${id}-price`} className="flex justify-between gap-3">
          Prix maximum
          <span className="price font-normal">
            {step === last ? "Tous les prix" : `${formatPrice(priceSteps[step] ?? 0)} par jour`}
          </span>
        </label>
        <input
          id={`${id}-price`}
          type="range"
          className="slider"
          min={0}
          max={last}
          value={step}
          aria-valuetext={`${formatPrice(priceSteps[step] ?? 0)} par jour`}
          onChange={(event) => {
            const index = Number(event.target.value);
            set("prixmax", index === last ? undefined : priceSteps[index]);
          }}
        />
      </div>
    </div>
  );
}
