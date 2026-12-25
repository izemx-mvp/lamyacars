import { useEffect, useRef, useState } from "react";

import type { Turntable } from "@/stage/turntable";

/** "Voir sous tous les angles": mounted on click, so the frames are only loaded on demand. */
export function TurntableViewer({ baseUrl, name }: { baseUrl: string; name: string }) {
  const surface = useRef<HTMLDivElement>(null);
  const turntable = useRef<Turntable | null>(null);
  const [position, setPosition] = useState(0);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let disposed = false;
    import("@/stage/turntable")
      .then(({ createTurntable }) => {
        if (disposed || !surface.current) return;
        turntable.current = createTurntable(surface.current, {
          baseUrl,
          onAngle: setPosition,
          onReady: () => setState("ready"),
          onError: () => setState("error"),
        });
      })
      .catch(() => setState("error"));
    return () => {
      disposed = true;
      turntable.current?.dispose();
    };
  }, [baseUrl]);

  return (
    <div>
      <div
        ref={surface}
        className="relative aspect-square cursor-grab touch-pan-y overflow-hidden bg-studio bg-cover bg-center select-none active:cursor-grabbing landscape:aspect-video"
      />
      <div className="mt-3">
        <label className="field">
          <span className="field-label">
            {state === "loading" && "Chargement des images…"}
            {state === "ready" && "Faites glisser pour tourner la voiture"}
            {state === "error" && "Les images n'ont pas pu être chargées. Rechargez la page."}
          </span>
          <input
            type="range"
            className="slider"
            min={0}
            max={100}
            value={Math.round(position * 100)}
            aria-label={`Angle de vue, ${name}`}
            disabled={state !== "ready"}
            onChange={(event) => turntable.current?.setAngle(Number(event.target.value) / 100)}
          />
        </label>
      </div>
    </div>
  );
}
