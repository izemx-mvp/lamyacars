import type { ReactNode } from "react";

/** Title on the left, one or two sentences on the right: the same opening for every section. */
export function SectionHead({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="section-head">
      <h2 id={id} className="title-1">
        {title}
      </h2>
      {children && <div className="lead">{children}</div>}
    </div>
  );
}
