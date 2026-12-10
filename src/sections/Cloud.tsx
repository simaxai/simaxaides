import { useState } from "react";
import vaultImg from "../assets/vault.jpg";
import { Reveal, Rule, useInView } from "../lib/motion";
import { SectionHead } from "../components/ui";

/** Storage meter that fills itself when it scrolls into view. */
function Meter({ pct }: { pct: number }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className="mt-3.5 h-[6px] w-full overflow-hidden bg-white/10">
      <div
        className="h-full bg-white transition-[width] duration-1000 ease-[cubic-bezier(.16,1,.3,1)]"
        style={{ width: inView ? `${pct}%` : "0%" }}
      />
    </div>
  );
}

const SAVED = [
  "Sessions and prompts",
  "Model configuration",
  "Team presets",
  "Clipboard snippets",
];

const PROTECTED = [
  "AES-256-GCM before upload",
  "Zero-knowledge: we cannot read it",
  "Keys derived, never transmitted",
  "Region-locked: EU or JP, your choice",
];

const METER: [string, string][] = [
  ["Last backup", "Today · 14:02"],
  ["Keys", "From your passphrase"],
  ["Plan", "Basic · 5 GB"],
];

export default function Cloud() {
  const [on, setOn] = useState(false);

  return (
    <section id="cloud" className="scroll-mt-24 pt-32 pb-4 md:pt-44 md:pb-4">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">
        <SectionHead
          index="07"
          label="Cloud"
          title={
            <>
              Backed up. <span className="text-white/55">Unreadable to us.</span>
            </>
          }
          lead="Off by default. Turn it on only if you want the same sessions on more than one machine."
        />

        {/* control panel */}
        <Reveal delay={120} className="mt-12 md:mt-16">
          <div className="rounded-[28px] bg-[#0A0A0A]/90 p-6 backdrop-blur-xl backdrop-saturate-150 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div>
                <p className="text-[19px] font-light tracking-[-0.01em] md:text-[22px]">
                  Cloud sync
                </p>
                <p className="spec mt-2.5 text-white/55">
                  {on ? "On · Frankfurt (eu-central)" : "Off · nothing leaves this device"}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-label="Cloud sync"
                onClick={() => setOn((v) => !v)}
                className={`relative h-8 w-14 shrink-0 rounded-full border transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
                  on ? "border-white bg-white" : "border-white/25 bg-white/10"
                }`}
              >
                <span
                  className={`absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full transition-all duration-300 ease-[cubic-bezier(.16,1,.3,1)] ${
                    on ? "left-[29px] bg-black" : "left-[3px] bg-white"
                  }`}
                />
              </button>
            </div>

            {on ? (
              <div className="mt-7 border-t border-white/12 pt-6">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="spec text-white/55">Stored</span>
                  <span className="spec text-white/90">2.4 GB of 5 GB</span>
                </div>
                <Meter pct={48} />
                <dl className="mt-7 grid gap-x-8 gap-y-4 sm:grid-cols-3">
                  {METER.map(([k, v]) => (
                    <div key={k}>
                      <dt className="micro text-white/50">{k}</dt>
                      <dd className="mt-2 text-[15px] font-light text-white/85">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : (
              <p className="mt-7 max-w-[54ch] border-t border-white/12 pt-6 text-[16px] font-light leading-[1.7] text-white/60">
                0 bytes stored. Sessions, prompts and settings stay exactly where they are. If you
                never flip this switch, there is nothing on our side to hand over.
              </p>
            )}
          </div>
        </Reveal>

        {/* material break: the sealed case */}
        <Reveal delay={140} className="-mx-6 mt-14 md:-mx-10 md:mt-20 xl:-mx-16">
          <figure className="relative overflow-hidden">
            <img
              src={vaultImg}
              alt="A sealed matte-black anodised case under a single raking light."
              className="h-44 w-full object-cover object-center md:h-72"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/15 to-black/55" />
            <figcaption className="absolute inset-x-0 bottom-0 flex items-baseline justify-between gap-4 px-6 pb-5 md:px-10 xl:px-16">
              <span className="micro text-white/70">Fig. 07 · sealed at rest</span>
              <span className="spec text-white/50">AES-256-GCM</span>
            </figcaption>
          </figure>
        </Reveal>

        {/* two lists */}
        <div className="mt-14 grid grid-cols-12 gap-x-10 gap-y-12 md:mt-20">
          <div className="col-span-12 md:col-span-6">
            <Reveal>
              <p className="micro text-white/65">What is saved</p>
            </Reveal>
            <Reveal delay={100} className="mt-5 max-w-[64px]">
              <Rule delay={160} />
            </Reveal>
            <ul className="mt-6">
              {SAVED.map((s, i) => (
                <Reveal key={s} delay={i * 80}>
                  <li className="border-b border-white/12 py-4 text-[17px] font-light text-white/80 transition-all duration-300 hover:translate-x-1 hover:text-white">
                    {s}
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>

          <div className="col-span-12 md:col-span-5 md:col-start-8">
            <Reveal>
              <p className="micro text-white/65">What is protected</p>
            </Reveal>
            <Reveal delay={100} className="mt-5 max-w-[64px]">
              <Rule delay={160} />
            </Reveal>
            <ul className="mt-6">
              {PROTECTED.map((s, i) => (
                <Reveal key={s} delay={i * 80}>
                  <li className="border-b border-white/12 py-4 text-[17px] font-light text-white/80 transition-all duration-300 hover:translate-x-1 hover:text-white">
                    {s}
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>

        <Reveal delay={200} className="mt-12">
          <p className="spec leading-[2] text-white/55">
            5 GB for everyone, with no paid tier to buy more · export or delete everything at
            any time
          </p>
        </Reveal>
      </div>
    </section>
  );
}
