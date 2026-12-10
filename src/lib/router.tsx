import { useEffect, useState } from "react";

/** Every page of the site, in the order they appear in the index. */
export const SITE_INDEX = [
  { route: "index", n: "00", label: "Index", desc: "Every page, one button each" },
  { route: "", n: "01", label: "Home", desc: "What SIMAX is, in one screen" },
  { route: "features", n: "02", label: "Features", desc: "Six subsystems, one binary" },
  { route: "playground", n: "03", label: "Playground", desc: "A live session against S AI 1.3" },
  { route: "models", n: "04", label: "Models", desc: "The registry and its spec sheets" },
  { route: "benchmarks", n: "05", label: "Benchmarks", desc: "Harness, numbers, methodology" },
  { route: "privacy", n: "06", label: "Privacy", desc: "What we collect: nothing" },
  { route: "cloud", n: "07", label: "Cloud", desc: "Optional encrypted backup" },
  { route: "support", n: "08", label: "Support", desc: "Answers, and a person to write to" },
  { route: "download", n: "09", label: "Download", desc: "SIMAX CORE for Windows, signed" },
  { route: "company", n: "10", label: "Company", desc: "Who, where, and under which number" },
] as const;

export type Route = (typeof SITE_INDEX)[number]["route"] | "thanks" | "notfound";

const ALL_ROUTES = [...SITE_INDEX.map((s) => s.route), "thanks"];

export function parseRoute(): Route {
  if (typeof window === "undefined") return "";
  const raw = window.location.hash.replace(/^#\/?/, "").split("?")[0].trim().replace(/\/$/, "");
  if (raw === "") return "";
  return (ALL_ROUTES as readonly string[]).includes(raw) ? (raw as Route) : "notfound";
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute());

  useEffect(() => {
    const onHash = () => setRoute(parseRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  return route;
}

/** Titles the document per page — the browser tab is part of the interface. */
export function useDocumentTitle(route: Route) {
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (route === "thanks") {
      document.title = "Download complete — SIMAX AI";
      return;
    }
    if (route === "notfound") {
      document.title = "Not found — SIMAX AI";
      return;
    }
    const page = SITE_INDEX.find((p) => p.route === route);
    document.title = page
      ? page.route === ""
        ? "SIMAX AI — Intelligence that stays on your device"
        : `${page.label} — SIMAX AI`
      : document.title;
  }, [route]);
}

export function href(route: string) {
  return route ? `#/${route}` : "#/";
}

/** Programmatic navigation; the layout resets the scroll position. */
export function navigate(route: string) {
  const target = href(route);
  if (window.location.hash === target) {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    return;
  }
  window.location.hash = target;
}
