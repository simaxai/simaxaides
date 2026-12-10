import studio from "../assets/studio.jpg";
import Voices from "../sections/Voices";
import { Reveal, Rule, useParallax } from "../lib/motion";

const FACTS: [string, string][] = [
  ["Founded", "March 2021"],
  ["Offices", "Lisbon · Kyoto"],
  ["People", "23 (8 on the runtime)"],
  ["Registration", "NIPC 515 402 118"],
  ["Audit", "SOC 2 Type II · Nov 2025"],
  ["Funding", "Self-funded, no outside money"],
];

const PEOPLE: [string, string, string][] = [
  ["Marta Reis", "Operations & support", "Lisbon"],
  ["Dario Alves", "Runtime & kernels", "Lisbon"],
  ["Yuki Tanabe", "Quantisation & models", "Kyoto"],
  ["Anna Kowalski", "Research", "Kraków"],
];

export default function Company() {
  const plateRef = useParallax(0.12);
  return (
    <section id="company" className="pt-28 md:pt-36">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">

        <Reveal delay={80}>
          <h1 className="mt-10 max-w-[16ch] text-[clamp(2.5rem,7vw,6.5rem)] font-thin leading-[0.98] tracking-[-0.045em] md:mt-14">
            Twenty-three people, <span className="text-white/55">two time zones.</span>
          </h1>
        </Reveal>

        <div className="mt-14 grid grid-cols-12 gap-x-10 gap-y-12 md:mt-20">
          {/* margin column */}
          <aside className="col-span-12 lg:col-span-4 xl:col-span-3">
            <Reveal>
              <dl className="border-t border-white/15">
                {FACTS.map(([k, v]) => (
                  <div
                    key={k}
                    className="flex items-baseline justify-between gap-4 border-b border-white/12 py-3.5"
                  >
                    <dt className="spec text-white/50">{k}</dt>
                    <dd className="spec text-right text-white/85">{v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal delay={140}>
              <div className="mt-8 border-l border-white/20 pl-5">
                <p className="micro text-white/50">Press &amp; hiring</p>
                <p className="mt-3 text-[15px] font-light leading-[1.7] text-white/70">
                  press@simax.ai
                  <br />
                  <span className="text-white/50">
                    Two open roles on the runtime team. Write to Dario.
                  </span>
                </p>
              </div>
            </Reveal>
          </aside>

          {/* essay */}
          <div className="col-span-12 lg:col-span-7 lg:col-start-6">
            <Reveal delay={60}>
              <p className="text-[19px] font-light leading-[1.7] text-white/85 md:text-[22px]">
                SIMAX began in 2021 because three of us were tired of sending other people's
                documents to somebody else's computer, and could not find a runtime that did not
                treat that as an acceptable default.
              </p>
            </Reveal>

            <Reveal delay={140}>
              <div className="mt-8 space-y-6 text-[16px] font-light leading-[1.8] text-white/60 md:text-[17px]">
                <p>
                  Eleven of us work from an office above a print shop in Lisbon; nine share a floor
                  in Kyoto; three are spread across Europe. The runtime team is eight people. We
                  have taken no outside money, and we sell nothing beyond the one free build. That is
                  the only reason the roadmap can be this boring.
                </p>
                <p>
                  The work itself is unglamorous: scheduler behaviour, quantisation error, memory
                  pressure on machines we do not own, and a long tail of drivers that misreport what
                  they support. We ship on Thursdays. Unless Thursday is bad.
                </p>
              </div>
            </Reveal>

            <Reveal delay={200} className="mt-10">
              <a
                href="mailto:hello@simax.ai"
                className="inline-block border-b border-white/30 pb-1 text-[17px] font-light text-white transition-colors hover:border-white"
              >
                hello@simax.ai
              </a>
            </Reveal>
          </div>
        </div>
      </div>

      {/* full-bleed plate */}
      <Reveal delay={100} className="mt-16 md:mt-24">
        <figure
          className="relative w-full overflow-hidden"
          style={{
            maskImage: "linear-gradient(to bottom, transparent 0%, #000 28%, #000 72%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, #000 28%, #000 72%, transparent 100%)",
          }}
        >
          <div ref={plateRef} className="absolute inset-x-0 -top-[14%] h-[128%] will-change-transform">
            <img
              src={studio}
              alt="The SIMAX workbench in Lisbon: a closed laptop, a stack of printed sheets and a steel ruler in hard morning light."
              className="h-full w-full object-cover object-center"
            />
          </div>
        </figure>
      </Reveal>

      <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">
        <div className="grid grid-cols-12 gap-x-10 gap-y-10 pt-6">
          <div className="col-span-12 md:col-span-3 xl:col-span-2">
            <Reveal>
              <p className="micro text-white/65">
                People <span className="text-white/35">/</span> 23
              </p>
            </Reveal>
            <Reveal delay={100} className="mt-5 max-w-[64px]">
              <Rule delay={180} />
            </Reveal>
          </div>

          <div className="col-span-12 md:col-span-9 xl:col-span-10">
            {PEOPLE.map(([name, role, city], i) => (
              <Reveal key={name} delay={i * 80}>
                <div className="group -mx-3 grid grid-cols-12 items-baseline gap-x-6 gap-y-1 rounded-[12px] border-t border-white/12 px-3 py-5 transition-colors duration-300 hover:bg-white/[0.03] md:py-6">
                  <div className="col-span-12 text-[19px] font-light tracking-[-0.01em] transition-colors duration-300 group-hover:text-white md:col-span-4 md:text-[22px]">
                    {name}
                  </div>
                  <div className="col-span-7 text-[15px] font-light text-white/60 transition-colors duration-300 group-hover:text-white/80 md:col-span-5">
                    {role}
                  </div>
                  <div className="spec col-span-5 text-right text-white/50 transition-colors duration-300 group-hover:text-white/70 md:col-span-3">
                    {city}
                  </div>
                </div>
              </Reveal>
            ))}
            <Rule delay={100} />
          </div>
        </div>
      </div>

      <Voices />

      <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">
        <div className="grid grid-cols-12 gap-x-10 gap-y-10">
          <div className="col-span-12 md:col-span-9 md:col-start-4 xl:col-span-10 xl:col-start-3">
            <Reveal delay={220}>
              <p className="spec max-w-[70ch] leading-[2] text-white/50">
                Colophon: set in DM Sans by Adrien Coquet and DM Mono by Frank Grießhammer. Plates
                photographed on the bench in Lisbon, February 2026. Hand-built: no trackers, no
                cookie banner, no third-party scripts.
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
