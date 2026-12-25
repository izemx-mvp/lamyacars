import { useEffect, useState } from "react";

import { site } from "@/config/site";
import { agencyClosedReason, casablancaNow, isSunday } from "@/lib/booking";

/** "Agence ouverte jusqu'à 18h", from the time in Casablanca. Falls back to the hours. */
export function OpenStatus({ className = "" }: { className?: string }) {
  const [text, setText] = useState<{ open: boolean; label: string } | null>(null);

  useEffect(() => {
    const update = () => {
      const now = casablancaNow(new Date());
      const open = agencyClosedReason(now) === null;
      const hour = Number(now.time.slice(0, 2));
      const tomorrow = new Date(Date.parse(`${now.date}T00:00:00Z`) + 864e5)
        .toISOString()
        .slice(0, 10);
      let next = `demain à ${site.hours.open}h`;
      if (!isSunday(now.date) && hour < site.hours.open) next = `à ${site.hours.open}h`;
      else if (isSunday(tomorrow)) next = `lundi à ${site.hours.open}h`;
      setText({
        open,
        label: open
          ? `Agence ouverte jusqu'à ${site.hours.close}h`
          : `Agence fermée, ouvre ${next}`,
      });
    };
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span
        aria-hidden="true"
        className={`size-2 shrink-0 rounded-full ${text?.open ? "bg-[#25d366]" : "bg-mist"}`}
      />
      {text?.label ?? `${site.hours.days}, ${site.hours.text}`}
    </span>
  );
}
