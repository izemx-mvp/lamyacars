import { ShieldCheck } from "lucide-react";
import { useEffect, useId, useState, type FormEvent } from "react";

import { whatsappLink } from "@/config/site";
import { casablancaNow, choiceLabel } from "@/lib/booking";
import { CarOptions } from "./BookingForm";
import { DateInput } from "./DateInput";

const profiles = ["Entreprise", "Expatrié", "MRE", "Particulier"];

/** Monthly quote request. The price is given by the agency, never estimated here. */
export function MonthlyForm() {
  const id = useId();
  const [profile, setProfile] = useState("Entreprise");
  const [choice, setChoice] = useState("");
  const [months, setMonths] = useState("1");
  const [start, setStart] = useState("");
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [today, setToday] = useState("");
  useEffect(() => setToday(casablancaNow(new Date()).date), []);

  const errors = {
    choice: choice ? "" : "Choisissez une voiture ou une catégorie.",
    start: !start
      ? "Indiquez la date de départ."
      : today && start < today
        ? "Cette date est déjà passée."
        : "",
    months: Number(months) >= 1 ? "" : "Indiquez un nombre de mois, 1 au minimum.",
  };
  const show = (key: keyof typeof errors) => (submitted ? errors[key] : "");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    const form = event.currentTarget;
    if (Object.values(errors).some(Boolean)) {
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    const [year, month, day] = start.split("-");
    const message = [
      "Bonjour Lamyacars, je souhaite un devis pour une location longue durée.",
      "",
      `Profil : ${profile}`,
      `Voiture : ${choiceLabel(choice)}`,
      `Départ : ${day}/${month}/${year}`,
      `Durée : ${Number(months)} mois`,
      ...(name.trim() ? [`Nom : ${name.trim()}`] : []),
    ].join("\n");
    window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
  };

  const invalid = (key: keyof typeof errors) =>
    show(key) ? { "aria-invalid": true, "aria-describedby": `${id}-${key}-error` } : {};
  const error = (key: keyof typeof errors) =>
    show(key) && (
      <p id={`${id}-${key}-error`} className="field-error">
        {show(key)}
      </p>
    );

  return (
    <form
      id="reserver"
      noValidate
      onSubmit={submit}
      className="grid content-start gap-3"
      aria-labelledby="reserver-titre"
    >
      <h2 id="reserver-titre" tabIndex={-1} className="title-3 outline-none">
        Demander un devis au mois
      </h2>
      <div className="field">
        <label htmlFor={`${id}-profile`}>Vous êtes</label>
        <select
          id={`${id}-profile`}
          className="input"
          value={profile}
          onChange={(event) => setProfile(event.target.value)}
        >
          {profiles.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${id}-car`}>Voiture</label>
        <select
          id={`${id}-car`}
          className="input"
          value={choice}
          onChange={(event) => setChoice(event.target.value)}
          {...invalid("choice")}
        >
          <CarOptions empty="Choisir une voiture" />
        </select>
        {error("choice")}
      </div>
      <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-3">
        <div className="field">
          <label htmlFor={`${id}-start`}>Départ</label>
          <DateInput
            id={`${id}-start`}
            min={today || undefined}
            value={start}
            onValue={setStart}
            {...invalid("start")}
          />
          {error("start")}
        </div>
        <div className="field">
          <label htmlFor={`${id}-months`}>Mois</label>
          <input
            id={`${id}-months`}
            type="number"
            inputMode="numeric"
            min={1}
            className="input"
            value={months}
            onChange={(event) => setMonths(event.target.value)}
            {...invalid("months")}
          />
          {error("months")}
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${id}-name`}>
          Nom ou société <span className="font-normal text-slate">(facultatif)</span>
        </label>
        <input
          id={`${id}-name`}
          autoComplete="organization"
          className="input"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <p className="border-t border-line pt-4 text-[15px] text-slate">
        Les prix affichés dans la liste sont des prix par jour. L'agence calcule votre tarif au
        mois.
      </p>
      <button type="submit" className="btn btn-primary w-full">
        Demander le devis sur WhatsApp
      </button>
      <p className="form-note">
        <ShieldCheck size={18} aria-hidden="true" />
        Devis sans engagement. L'agence répond du lundi au samedi.
      </p>
    </form>
  );
}
