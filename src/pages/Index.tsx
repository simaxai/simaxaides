import { useState } from "react";
import { IconArrowRight, IconSearch, PAGE_ICON } from "../components/icons";
import { Reveal } from "../lib/motion";
import { SITE_INDEX, href } from "../lib/router";

export default function Index() {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const pages = needle
    ? SITE_INDEX.filter((p) => `${p.n} ${p.label} ${p.desc}`.toLowerCase().includes(needle))
    : SITE_INDEX;

  return (
    <section id="index" className="pt-28 md:pt-36">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">

        <Reveal delay={70}>
          <h1 className="mt-10 max-w-[15ch] text-[clamp(2.5rem,7vw,6.5rem)] font-thin leading-[0.98] tracking-[-0.045em] md:mt-14">
            Every page, <span className="text-white/55">one button.</span>
          </h1>
        </Reveal>

        <Reveal delay={150} className="mt-10">
          <label className="flex max-w-[440px] items-center gap-3 rounded-full border border-white/15 bg-white/5 px-5 py-3.5 backdrop-blur-xl transition-colors focus-within:border-white/40">
            <IconSearch size={16} className="shrink-0 text-white/50" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter pages…"
              className="min-w-0 flex-1 bg-transparent text-[16px] font-light text-white placeholder:text-white/40 focus:outline-none"
            />
            <span className="spec shrink-0 text-white/40">{pages.length}</span>
          </label>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 md:mt-14 md:gap-5">
          {pages.map((p, i) => {
            const Icon = PAGE_ICON[p.route] ?? IconArrowRight;
            return (
              <Reveal key={p.route || "home"} delay={(i % 2) * 80 + Math.floor(i / 2) * 50}>
                <a
                  href={href(p.route)}
                  className="group flex h-full items-start justify-between gap-5 rounded-[28px] bg-[#0A0A0A] p-7 transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-1 hover:bg-white hover:text-black md:p-8"
                >
                  <span className="flex min-w-0 items-start gap-5">
                    <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-rotate-6 group-hover:border-black/15 group-hover:bg-black/5">
                      <Icon
                        size={19}
                        className="text-white transition-all duration-500 group-hover:scale-110 group-hover:text-black"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="spec block text-white/45 transition-colors duration-500 group-hover:text-black/55">
                        {p.n}
                      </span>
                      <span className="mt-3 block text-[26px] font-light tracking-[-0.025em] md:text-[32px]">
                        {p.label}
                      </span>
                      <span className="mt-2 block text-[15px] font-light leading-[1.6] text-white/55 transition-colors duration-500 group-hover:text-black/65">
                        {p.desc}
                      </span>
                    </span>
                  </span>
                  <IconArrowRight
                    size={20}
                    className="mt-2 shrink-0 text-white/40 transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-1 group-hover:text-black"
                  />
                </a>
              </Reveal>
            );
          })}
        </div>

        {pages.length === 0 && (
          <p className="mt-10 text-[16px] font-light text-white/55">
            Nothing matches “{q}”.{" "}
            <button
              type="button"
              onClick={() => setQ("")}
              className="border-b border-white/40 pb-0.5 text-white transition-colors hover:border-white"
            >
              Clear
            </button>
          </p>
        )}
      </div>
    </section>
  );
}
