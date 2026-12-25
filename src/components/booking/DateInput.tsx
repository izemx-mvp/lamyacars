import { useState, type InputHTMLAttributes } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> & {
  value: string;
  onValue: (value: string) => void;
};

const format = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/**
 * The browser's own date field and calendar, with the date written in French on top
 * ("lun. 12 janv."). As soon as a date is typed on the keyboard, the field shows itself.
 */
export function DateInput({ value, onValue, className = "", ...props }: Props) {
  const [typing, setTyping] = useState(false);
  const date = value ? new Date(`${value}T00:00:00Z`) : null;
  const text = date && !Number.isNaN(date.getTime()) ? format.format(date) : "Choisir";
  return (
    <span className="date" data-typing={typing} data-empty={!value}>
      <input
        {...props}
        type="date"
        className={`input ${className}`}
        value={value}
        onChange={(event) => onValue(event.target.value)}
        onClick={(event) => {
          try {
            event.currentTarget.showPicker();
          } catch {
            // Older browsers open their calendar from the field itself.
          }
        }}
        onKeyDown={(event) => {
          if (event.key !== "Tab" && event.key !== "Shift") setTyping(true);
        }}
        onBlur={() => setTyping(false)}
      />
      <span className="date-text" aria-hidden="true">
        {text}
      </span>
    </span>
  );
}
