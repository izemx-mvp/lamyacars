import { useLocation } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

/** The logo's light streak, crossing the top of the screen once when the page changes. */
export function PageTrail() {
  const { pathname } = useLocation();
  const previous = useRef(pathname);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    setRun((value) => value + 1);
  }, [pathname]);

  return run ? <div key={run} className="page-trail" aria-hidden="true" /> : null;
}
