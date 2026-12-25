import type { ReactNode } from "react";

/** Dark band at the top of the text pages. */
export function PageIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="on-dark bg-asphalt pt-(--header) text-white">
      <div className="shell pt-14 pb-16 lg:pt-24 lg:pb-24">
        <h1 className="title-1 max-w-[22ch]">{title}</h1>
        <div className="measure mt-5 text-[#c3cad0]">{children}</div>
      </div>
    </div>
  );
}
