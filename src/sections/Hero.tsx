import type { CSSProperties } from "react";
import { IconArrowRight, IconMonitor } from "../components/icons";
import heroImg from "../assets/hero.jpg";
import { CountUp, Reveal, Rule, useParallax } from "../lib/motion";
import { GlassButton } from "../components/ui";
import { href } from "../lib/router";
import emblem from "../assets/logo.png";
import Wordmark from "../components/Wordmark";

const STATS = [
  { value: 0.9, decimals: 1, suffix: "s", label: "Median first token", note: "S AI 1.3 · on Windows" },
  { value: 128, decimals: 0, suffix: "K", label: "Context window", note: "200K on S AI 2.0" },
  { value: 0, decimals: 0, suffix: " B", label: "Telemetry sent", note: "No exceptions" },
  { value: 3, decimals: 0, suffix: "", label: "Models in registry", note: "S AI · Q4_K_M" },
];

const fade = (ms: number) => ({ "--d": `${ms}ms` } as CSSProperties);

export default function Hero() {
  const parallaxRef = useParallax(0.1);

  return (
    <section id="hero" className="relative">
      {/* a lamp above the plate: depth without a single hue */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[78vh]"
        style={{
          background:
            "radial-gradient(58% 55% at 50% -8%, rgba(255,255,255,0.075), rgba(255,255,255,0) 72%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-[1440px] px-6 pt-28 md:px-10 md:pt-32 xl:px-16">
        {/* the brand emblem, inverted to shine on black, crowned above the living wordmark */}
        <div className="fadeup flex justify-center" style={fade(90)}>
          <img
            src={emblem}
            alt="SIMAX AI emblem"
            draggable={false}
            className="h-16 w-auto select-none opacity-90 invert md:h-20"
          />
        </div>
      </div>

      {/* the wordmark's home: a dedicated stage at the top of the page */}
      <div className="relative h-[44vh] min-h-[300px] md:h-[52vh]">
        <Wordmark />
      </div>

      <div className="relative mx-auto w-full max-w-[1440px] px-6 pb-14 md:px-10 md:pb-20 xl:px-16">
        <div className="grid grid-cols-12 gap-x-10 gap-y-10">
          <div className="col-span-12 lg:col-span-6">
            <h1 className="text-[clamp(2.1rem,4vw,3.9rem)] font-thin leading-[1.04] tracking-[-0.045em]">
              <span className="linemask" style={fade(300)}>
                <span>Intelligence</span>
              </span>
              <span className="linemask" style={fade(390)}>
                <span>that stays</span>
              </span>
              <span className="linemask" style={fade(480)}>
                <span className="text-white/55">on your device.</span>
              </span>
            </h1>
          </div>

          <div className="col-span-12 lg:col-span-5 lg:col-start-8">
            <p
              className="fadeup max-w-[52ch] text-[17px] font-light leading-[1.75] text-white/60 xl:text-[19px]"
              style={fade(560)}
            >
              SIMAX AI is a runtime for frontier open weights. It compiles them onto the silicon in
              front of you, keeps every token on the machine, and answers in under a second, with
              the network cable pulled.
            </p>

            <div className="fadeup mt-9 flex flex-wrap items-center gap-4" style={fade(660)}>
              <GlassButton href={href("download")}>
                <IconMonitor size={16} />
                Download for Windows
                <span className="spec ml-1 text-white/60 transition-colors group-hover:text-black/60">
                  82.5 MB
                </span>
              </GlassButton>

              <a
                href={href("models")}
                className="group inline-flex items-center gap-2 text-[15px] font-light text-white/65 transition-colors hover:text-white"
              >
                <span className="border-b border-white/30 pb-0.5 transition-colors group-hover:border-white">
                  See the model registry
                </span>
                <IconArrowRight
                  size={15}
                  className="transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* full-bleed material band */}
      <div
        className="relative mt-14 h-[42vh] min-h-[260px] w-full overflow-hidden md:mt-20 md:h-[56vh]"
        style={{
          maskImage: "linear-gradient(to bottom, transparent 0%, #000 34%, #000 68%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, #000 34%, #000 68%, transparent 100%)",
        }}
      >
        <div ref={parallaxRef} className="absolute inset-x-0 -top-[12%] h-[124%] will-change-transform">
          <img
            src={heroImg}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover object-center opacity-90"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/10 to-black/70" />
      </div>

      {/* stats band */}
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">
        <Rule />
        <div className="grid grid-cols-2 md:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal
              key={s.label}
              delay={i * 110}
              className={`py-9 pr-4 md:py-12 ${i % 2 === 0 ? "pl-0" : "pl-5"} ${
                i === 0 ? "md:pl-0" : "md:pl-8"
              } ${i % 2 === 1 ? "border-l border-white/10" : ""} ${
                i >= 2 ? "border-t border-white/10 md:border-t-0" : ""
              } ${i >= 1 ? "md:border-l md:border-white/10" : ""}`}
            >
              <div className="text-[clamp(2.4rem,6vw,4.75rem)] font-extralight leading-none tracking-[-0.05em] text-white">
                <CountUp to={s.value} decimals={s.decimals} suffix={s.suffix} delay={i * 120} />
              </div>
              <div className="micro mt-4 text-white/55">{s.label}</div>
            </Reveal>
          ))}
        </div>
        <Rule delay={200} />
      </div>
    </section>
  );
}
