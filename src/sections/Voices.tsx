import { Reveal, Rule } from "../lib/motion";

const QUOTES = [
  {
    quote: "We replaced a four-thousand-dollar inference bill with a laptop and a shell script.",
    name: "P. Nandakumar",
    role: "Ledgerline",
  },
  {
    quote: "The first local runtime where offline does not mean degraded.",
    name: "M. Okafor",
    role: "Northwind Labs",
  },
  {
    quote: "Our auditors stopped asking after the first review.",
    name: "S. Bergström",
    role: "Kolibri Health",
  },
];

export default function Voices() {
  return (
    <section id="voices" className="scroll-mt-24 pt-28 pb-24 md:pt-36 md:pb-36">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">
        <div className="grid grid-cols-12 gap-x-6 gap-y-7 md:gap-x-10">
          <div className="col-span-12 md:col-span-3 xl:col-span-2">
            <Reveal>
              <p className="micro text-white/65">
                Voices <span className="text-white/35">/</span> In production
              </p>
            </Reveal>
            <Reveal delay={120} className="mt-5 max-w-[64px]">
              <Rule delay={200} />
            </Reveal>
          </div>
        </div>

        <div className="mt-14 grid gap-x-10 gap-y-10 md:mt-20 lg:grid-cols-3">
          {QUOTES.map((q, i) => (
            <Reveal key={q.name} delay={i * 120}>
              <figure className="group flex h-full flex-col border-t border-white/20 pt-6 transition-colors duration-500 hover:border-white">
                <blockquote className="text-[19px] font-light leading-[1.55] tracking-[-0.01em] md:text-[21px]">
                  “{q.quote}”
                </blockquote>
                <figcaption className="mt-6 text-[15px] font-light text-white/55 transition-colors duration-500 group-hover:text-white">
                  {q.name}
                  <span className="text-white/35"> · {q.role}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
