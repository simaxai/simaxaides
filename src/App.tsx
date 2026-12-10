import { useEffect, useRef, useState } from "react";
import Nav from "./components/Nav";
import NextButton from "./components/NextButton";
import MobileTabs from "./components/MobileTabs";
import Home from "./pages/Home";
import Index from "./pages/Index";
import Company from "./pages/Company";
import Thanks from "./pages/Thanks";
import NotFound from "./pages/NotFound";
import Cloud from "./sections/Cloud";
import Features from "./sections/Features";
import Demo from "./sections/Demo";
import { Models, Privacy } from "./sections/Models";
import Benchmarks from "./sections/Benchmarks";
import Faq from "./sections/Faq";
import { Download, Footer } from "./sections/Download";
import { useDocumentTitle, useRoute, type Route } from "./lib/router";
import { initSmoothScroll, jumpToTop } from "./lib/smooth";

function renderPage(route: Route) {
  switch (route) {
    case "index":
      return <Index />;
    case "features":
      return <Features />;
    case "playground":
      return <Demo />;
    case "models":
      return <Models />;
    case "benchmarks":
      return <Benchmarks />;
    case "privacy":
      return <Privacy />;
    case "cloud":
      return <Cloud />;
    case "support":
      return <Faq />;
    case "download":
      return <Download />;
    case "company":
      return <Company />;
    case "thanks":
      return <Thanks />;
    case "notfound":
      return <NotFound />;
    default:
      return <Home />;
  }
}

export default function App() {
  const route = useRoute();
  const [palette, setPalette] = useState(false);
  const [tucked, setTucked] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);
  useDocumentTitle(route);

  useEffect(() => {
    initSmoothScroll();
  }, []);

  useEffect(() => {
    jumpToTop();
    /* keyboard focus follows the page, not the link that was unmounted */
    mainRef.current?.focus({ preventScroll: true });
  }, [route]);

  /* the top bar tucks away on the way down, returns on the way up */
  useEffect(() => {
    let frame = 0;
    let lastY = window.scrollY;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 6) {
        setTucked(y > 170 && y > lastY);
        lastY = y;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  /* remember the last page, so Home can offer to resume */
  useEffect(() => {
    if (!route || route === "thanks") return;
    try {
      window.localStorage.setItem("simax:last", route);
    } catch {
      /* private mode — the hint simply stays off */
    }
  }, [route]);

  return (
    <div className="relative min-h-screen bg-black text-white antialiased">
      <div className="grain" aria-hidden="true" />

      {/* ambient depth: a faint lamp above, a soft floor below — on every page */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(60% 42% at 50% -6%, rgba(255,255,255,0.05), rgba(255,255,255,0) 70%), radial-gradient(70% 30% at 50% 108%, rgba(255,255,255,0.035), rgba(255,255,255,0) 70%)",
        }}
      />

      <Nav route={route} palette={palette} setPalette={setPalette} />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:border focus:border-white/30 focus:bg-black focus:px-5 focus:py-3 focus:text-[13px] focus:text-white"
      >
        Skip to content
      </a>

      {/* one wrapper per page so the entrance choreography replays */}
      <main
        key={route}
        id="main"
        ref={mainRef}
        tabIndex={-1}
        className="pagein focus:outline-none"
      >
        {renderPage(route)}
      </main>

      <Footer />
      {/* one button on desktop; a glass tab bar takes its place on phones */}
      <div className="hidden md:block">
        <NextButton route={route} tucked={tucked || palette} />
      </div>
      <MobileTabs route={route} />
    </div>
  );
}
