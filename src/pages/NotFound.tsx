import { IconArrowRight, IconHome } from "../components/icons";
import { Reveal, Rule } from "../lib/motion";
import { href } from "../lib/router";

export default function NotFound() {
  return (
    <section id="notfound" className="pt-28 md:pt-36">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">

        <Reveal delay={70}>
          <h1 className="mt-10 max-w-[15ch] text-[clamp(2.4rem,7vw,6.5rem)] font-thin leading-[0.98] tracking-[-0.045em] md:mt-14">
            This page <span className="text-white/55">does not exist.</span>
          </h1>
        </Reveal>

        <div className="mt-12 grid grid-cols-12 gap-x-10 gap-y-10 md:mt-16">
          <div className="col-span-12 md:col-span-3 xl:col-span-2">
            <Reveal delay={120} className="max-w-[64px]">
              <Rule delay={200} />
            </Reveal>
          </div>

          <div className="col-span-12 md:col-span-9 xl:col-span-10">
            <Reveal delay={140}>
              <p className="max-w-[54ch] text-[17px] font-light leading-[1.75] text-white/60 md:text-xl">
                The address is either old or mistyped. Everything we publish is listed on the index
                page: one button per page, nothing hidden behind a menu.
              </p>
            </Reveal>

            <Reveal delay={220} className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href={href("index")}
                className="group inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-[15px] font-light text-white backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 hover:border-white hover:bg-white hover:text-black"
              >
                Open the index
                <IconArrowRight size={15} />
              </a>
              <a
                href={href("")}
                className="group inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-[15px] font-light text-white/75 backdrop-blur-xl transition-all duration-300 hover:border-white hover:bg-white hover:text-black"
              >
                <IconHome size={15} />
                Back to the start
              </a>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
