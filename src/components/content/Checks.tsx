import { Check, X } from "lucide-react";

/** A list with ticks, or with crosses for what is not included. */
export function Checks({ items, no = false }: { items: readonly string[]; no?: boolean }) {
  const Icon = no ? X : Check;
  return (
    <ul className="checks">
      {items.map((item) => (
        <li key={item}>
          <Icon
            size={20}
            strokeWidth={2}
            className={no ? "text-slate" : "text-blue-deep"}
            aria-hidden="true"
          />
          {item}
        </li>
      ))}
    </ul>
  );
}
