import { useEffect, useState } from "react";
import Hero from "../sections/Hero";
import { Reveal, Rule } from "../lib/motion";
import { SITE_INDEX, href } from "../lib/router";

const INCLUDES: [string, string][] = [
  ["Edition", "Basic, the only one we make, and free"],
  ["Includes", "SIMAX CORE, the CLI, and SDKs for Python, C# and TypeScript"],
  ["Models", "S AI 2.0, 1.3 and 1.2: three weights in the registry"],
  ["Platforms", "Windows 11, on x64 and ARM64"],
];

export default function Home() {
  const [last, setLast] = useState<{ route: string; label: string } | null>(null);

  useEffect(() => {
    try {
      const r = window.localStorage.getItem("simax:last");
      const hit = SITE_INDEX.find((p) => p.route && p.route === r);
      if (hit) setLast({ route: hit.route, label: hit.label });
    } catch {
      /* no storage, no hint */
    }
  }, []);

  return (
    <>
      <Hero />

      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">
          <div className="grid grid-cols-12 gap-x-10 gap-y-8">
            <div className="col-span-12 md:col-span-3 xl:col-span-2">
              <Reveal>
                <p className="micro text-white/65">
                  What it is <span className="text-white/35">/</span> in short
                </p>
              </Reveal>
              <Reveal delay={100} className="mt-5 max-w-[64px]">
                <Rule delay={180} />
              </Reveal>
            </div>

            <div className="col-span-12 md:col-span-8 md:col-start-5">
              <Reveal delay={60}>
                <p className="max-w-[32ch] text-[22px] font-light leading-[1.5] text-white/90 md:text-[34px] md:leading-[1.38]">
                  You install SIMAX once. It pulls a model, compiles it for your machine, and every
                  prompt after that is answered by the hardware in front of you.
                </p>
              </Reveal>

              <Reveal delay={150} className="mt-12">
                <dl className="border-t border-white/15">
                  {INCLUDES.map(([k, v]) => (
                    <div
                      key={k}
                      className="group -mx-3 grid grid-cols-12 gap-x-6 gap-y-1.5 rounded-[12px] border-b border-white/12 px-3 py-5 transition-colors duration-300 hover:bg-white/[0.03] md:py-6"
                    >
                      <dt className="spec col-span-12 text-white/50 transition-colors duration-300 group-hover:text-white/70 md:col-span-3">
                        {k}
                      </dt>
                      <dd className="col-span-12 max-w-[58ch] text-[16px] font-light leading-[1.65] text-white/75 transition-colors duration-300 group-hover:text-white/90 md:col-span-9 md:text-[17px]">
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Reveal>

              <Reveal delay={220} className="mt-10 flex flex-wrap items-center gap-4">
                <a
                  href={href("playground")}
                  className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-[15px] font-light text-white backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 hover:border-white hover:bg-white hover:text-black"
                >
                  Watch it run
                </a>
                <a
                  href={href("download")}
                  className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-[15px] font-light text-white/75 backdrop-blur-xl transition-all duration-300 hover:border-white hover:bg-white hover:text-black"
                >
                  Download
                </a>
                <a
                  href={href("index")}
                  className="text-[15px] font-light text-white/55 transition-colors hover:text-white"
                >
                  All pages
                </a>
              </Reveal>

              {last && (
                <Reveal delay={300}>
                  <p className="mt-8 text-[15px] font-light text-white/45">
                    Continue where you left off:{" "}
                    <a
                      href={href(last.route)}
                      className="border-b border-white/30 pb-0.5 text-white/85 transition-colors hover:border-white"
                    >
                      {last.label}
                    </a>
                  </p>
                </Reveal>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
