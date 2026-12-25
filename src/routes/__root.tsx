import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import archivo from "@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2?url";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { Photo } from "@/components/content/Photo";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { LightTrail } from "@/components/layout/LightTrail";
import { PageTrail } from "@/components/layout/PageTrail";
import { site } from "@/config/site";
import { fleet } from "@/lib/fleet";
import { structuredData } from "@/lib/seo";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function Message({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="hero not-found on-dark">
      <div className="hero-photo" style={{ "--position": "62% 20%" } as React.CSSProperties}>
        <Photo name="casablanca" eager />
      </div>
      <LightTrail />
      <div className="shell hero-grid">
        <div className="hero-text">
          <h1 className="title-hero">{title}</h1>
          <p className="lead mt-5">{text}</p>
          <div className="mt-8 flex flex-wrap gap-3">{children}</div>
        </div>
      </div>
    </div>
  );
}

function NotFoundComponent() {
  return (
    <Message
      title="Cette page n'existe pas"
      text="L'adresse a peut-être changé. Nos voitures, elles, sont toujours là."
    >
      <Link to="/nos-voitures/" className="btn btn-primary">
        Voir les {fleet.length} voitures
      </Link>
      <Link to="/" className="btn btn-line">
        Retour à l'accueil
      </Link>
    </Message>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <Message
      title="La page ne s'est pas affichée"
      text={`Un problème est survenu de notre côté. Réessayez, ou appelez l'agence au ${site.phone.display}.`}
    >
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Réessayer
      </button>
      <a href="/" className="btn btn-line">
        Retour à l'accueil
      </a>
    </Message>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Every page sets its own title and description. What is left here is what a 404 shows.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Page introuvable | Lamyacars" },
      {
        name: "description",
        content: "Location de voitures à Casablanca : luxe, SUV et citadines, livrées chez vous.",
      },
      { property: "og:site_name", content: site.name },
      { property: "og:locale", content: "fr_MA" },
      { property: "og:type", content: "website" },
      { name: "theme-color", content: "#0A0C0E" },
      ...(site.noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    ],
    links: [
      { rel: "preload", href: archivo, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(structuredData) }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

/** Runs before the first paint: the pinned scroll scene is only for visitors who can enjoy it. */
const motionScript = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!(navigator.connection&&navigator.connection.saveData))document.documentElement.setAttribute("data-motion","")}catch(e){}`;

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <a
        href="#contenu"
        className="btn btn-primary fixed top-2 left-2 z-[70] -translate-y-24 focus:translate-y-0"
      >
        Aller au contenu
      </a>
      <PageTrail />
      <Header />
      <main id="contenu" tabIndex={-1} className="outline-none">
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
      </main>
      <Footer />
      <ChatWidget />
    </QueryClientProvider>
  );
}
