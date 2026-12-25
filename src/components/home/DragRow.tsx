import { useRef, type ReactNode } from "react";

/** A native scrolling row that can also be dragged with a mouse. */
export function DragRow({ label, children }: { label: string; children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null);
  const drag = useRef({ active: false, moved: false, x: 0, left: 0 });

  return (
    <ul
      ref={row}
      aria-label={label}
      className="no-scrollbar flex cursor-grab snap-x gap-6 overflow-x-auto px-[max(var(--gutter),calc((100vw-1760px)/2+var(--gutter)))] pt-1 pb-4 active:cursor-grabbing"
      style={{ scrollPaddingInline: "var(--gutter)" }}
      onPointerDown={(event) => {
        if (event.pointerType !== "mouse" || !row.current) return;
        drag.current = {
          active: true,
          moved: false,
          x: event.clientX,
          left: row.current.scrollLeft,
        };
      }}
      onPointerMove={(event) => {
        const { active, x, left, moved } = drag.current;
        if (!active || !row.current) return;
        const distance = event.clientX - x;
        if (!moved && Math.abs(distance) > 5) {
          drag.current.moved = true;
          row.current.setPointerCapture(event.pointerId);
          row.current.style.scrollSnapType = "none";
        }
        if (drag.current.moved) row.current.scrollLeft = left - distance;
      }}
      onPointerUp={() => {
        drag.current.active = false;
        if (row.current) row.current.style.scrollSnapType = "";
      }}
      onPointerCancel={() => {
        drag.current.active = false;
      }}
      onClickCapture={(event) => {
        // The end of a drag is not a click on a car.
        if (drag.current.moved) event.preventDefault();
        drag.current.moved = false;
      }}
    >
      {children}
    </ul>
  );
}
