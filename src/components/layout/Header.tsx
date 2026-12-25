import { Link, useLocation } from "@tanstack/react-router";
import { Menu, Phone, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { OpenStatus } from "@/components/content/OpenStatus";
import { site } from "@/config/site";
import { navigation } from "./nav";
import { ReserveButton } from "./ReserveButton";

export function Logo({ height = 52 }: { height?: number }) {
  return (
    <img
      src="/brand/lamyacars-logo-white.webp"
      alt="Lamyacars, accueil"
      width={Math.round((height * 450) / 159)}
      height={height}
      className="-ml-3.5 block shrink-0"
    />
  );
}

export function Header() {
  const { pathname } = useLocation();
  const [hidden, setHidden] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  // Hides on the way down, returns on the way up. Always visible during the scroll story.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      document.documentElement.dataset["top"] = String(y < 40);
      const { story } = document.documentElement.dataset;
      if (y < 120 || story === "dark" || story === "light") setHidden(false);
      else if (Math.abs(y - last) > 6) setHidden(y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setHidden(false);
    menu.current?.close();
  }, [pathname]);

  return (
    <header
      className="header on-dark"
      data-overlay={pathname === "/"}
      data-photo={!/^\/(car|nos-voitures)?(\/|$)/.test(pathname)}
      data-hidden={hidden}
    >
      <div className="flex h-full items-center justify-between gap-6 px-[var(--gutter)]">
        <Link to="/" className="flex min-h-11 items-center">
          <Logo />
        </Link>
        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-7 whitespace-nowrap min-[1100px]:flex"
        >
          {navigation.map((item) => (
            <Link key={item.to} to={item.to} className="nav-link">
              {item.label}
            </Link>
          ))}
          <a className="nav-phone price" href={site.phone.href}>
            <Phone size={17} aria-hidden="true" />
            {site.phone.display}
          </a>
          <ReserveButton className="ml-2 min-h-11 px-6 py-2" />
        </nav>
        <div className="flex items-center gap-2 min-[1100px]:hidden">
          <ReserveButton className="min-h-11 px-5 py-2" />
          <button
            type="button"
            className="-mr-2.5 grid size-11 place-items-center"
            aria-label="Ouvrir le menu"
            onClick={() => menu.current?.showModal()}
          >
            <Menu aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        ref={menu}
        aria-label="Menu"
        className="on-dark m-0 h-dvh max-h-none w-full max-w-none bg-asphalt text-white"
      >
        <div className="flex h-16 items-center justify-between px-6">
          <Logo />
          <button
            type="button"
            className="-mr-2.5 grid size-11 place-items-center"
            aria-label="Fermer le menu"
            onClick={() => menu.current?.close()}
          >
            <X aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Menu mobile" className="px-6 pt-4">
          <ul>
            {navigation.map((item) => (
              <li key={item.to} className="border-b border-line-dark">
                <Link
                  to={item.to}
                  className="title-3 flex min-h-15 items-center font-bold [font-stretch:125%] aria-[current=page]:underline aria-[current=page]:decoration-blue aria-[current=page]:underline-offset-8"
                  onClick={() => menu.current?.close()}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <ReserveButton className="mt-8 w-full" onClick={() => menu.current?.close()} />
          <a href={site.phone.href} className="btn btn-line mt-3 w-full">
            Appeler le {site.phone.display}
          </a>
          <p className="mt-6 text-[16px] text-[#c3cad0]">
            <OpenStatus />
          </p>
        </nav>
      </dialog>
    </header>
  );
}
