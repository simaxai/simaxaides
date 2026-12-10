import { IconCheck, IconClose } from "../components/icons";
import { CountUp, Reveal, useInView } from "../lib/motion";
import { SectionHead } from "../components/ui";

const THROUGHPUT = [
  { label: "S AI 1.2", value: 96 },
  { label: "S AI 1.3", value: 41 },
  
  { label: "S AI 2.0", value: 19 },
];

const COMPARE: { metric: string; simax: string; cloud: string; win: boolean }[] = [
  { metric: "Median first token", simax: "0.9 s", cloud: "1.4 s", win: true },
  { metric: "Cost per 1M tokens", simax: "$0.00", cloud: "$3.50", win: true },
  { metric: "Works with the network down", simax: "Yes", cloud: "No", win: true },
  { metric: "Data leaving the device", simax: "0 B", cloud: "12.4 MB", win: true },
  { metric: "Cold start to usable", simax: "2.1 s", cloud: "0.4 s", win: false },
];

function Bar({ label, value, max, delay }: { label: string; value: number; max: number; delay: number }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const pct = Math.round((value / max) * 100);

  return (
    <div ref={ref} className="border-b border-white/12 py-5">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-[15px] font-light text-white/85 md:text-[17px]">{label}</span>
        <span className="tnum font-mono text-[13px] tracking-[0.08em] text-white/70">
          <CountUp to={value} delay={delay} duration={1200} /> tok/s
        </span>
      </div>
      <div className="mt-3.5 h-[7px] w-full overflow-hidden bg-white/10">
        <div
          className="h-full origin-left bg-white transition-[width] duration-1000 ease-[cubic-bezier(.16,1,.3,1)]"
          style={{
            width: inView ? `${pct}%` : "0%",
            transitionDelay: `${delay}ms`,
          }}
        />
      </div>
    </div>
  );
}

export default function Benchmarks() {
  const max = Math.max(...THROUGHPUT.map((t) => t.value));

  return (
    <section id="benchmarks" className="scroll-mt-24 pt-24 pb-28 md:pt-32 md:pb-44">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">
        <SectionHead
          index="05"
          label="Benchmarks"
          variant="stacked"
          title={
            <>
              Every figure, <span className="text-white/55">with its raw log.</span>
            </>
          }
          lead="Measured on a laptop that was also on a video call. Raw logs ship with every release, including the case we lose."
        />

        <div className="mt-14 grid grid-cols-12 gap-x-10 gap-y-14 md:mt-20">
          <div className="col-span-12 lg:col-span-7">
            <Reveal>
              <div className="flex items-baseline justify-between border-b border-white/25 pb-4">
                <p className="micro text-white/60">Decode throughput · 4K context · batch 1</p>

              </div>
            </Reveal>
            {THROUGHPUT.map((t, i) => (
              <Bar key={t.label} label={t.label} value={t.value} max={max} delay={i * 140} />
            ))}

          </div>

          <div className="col-span-12 lg:col-span-5">
            <Reveal>
              <div className="rounded-[28px] bg-[#0A0A0A] p-6 md:p-8">
                <div className="grid grid-cols-12 gap-3 border-b border-white/20 pb-4">
                  <div className="micro col-span-6 text-white/45">Metric</div>
                  <div className="micro col-span-3 text-right text-white">SIMAX</div>
                  <div className="micro col-span-3 text-right text-white/45">Cloud API</div>
                </div>

                {COMPARE.map((row) => (
                  <div
                    key={row.metric}
                    className="flex flex-col gap-2.5 border-b border-white/10 py-4 transition-colors duration-300 last:border-0 hover:bg-white/[0.03] md:grid md:grid-cols-12 md:items-center md:gap-3"
                  >
                    <div className="text-[15px] font-light leading-snug text-white/70 md:col-span-6 md:text-[14px]">
                      {row.metric}
                    </div>
                    <div className="flex items-center justify-between gap-4 md:col-span-3 md:justify-end">
                      <span className="spec text-white/40 md:hidden">SIMAX</span>
                      <span className="flex items-center gap-2">
                        <span className="tnum font-mono text-[14px] tracking-[0.06em] text-white md:text-[13px]">
                          {row.simax}
                        </span>
                        {row.win ? (
                          <IconCheck size={14} className="shrink-0 text-white" />
                        ) : (
                          <IconClose size={14} className="shrink-0 text-white/40" />
                        )}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 md:col-span-3 md:justify-end">
                      <span className="spec text-white/40 md:hidden">Cloud</span>
                      <span className="tnum font-mono text-[14px] tracking-[0.06em] text-white/55 md:text-[13px]">
                        {row.cloud}
                      </span>
                    </div>
                  </div>
                ))}

                <p className="spec mt-6 border-t border-white/10 pt-5 leading-[1.9] text-white/50">
                  Cloud figures: median of 200 requests to a leading hosted API, same prompts, same
                  day.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* full-bleed plate: the one place the page reverses to white */}
      <div className="mt-16 bg-white text-black md:mt-24">
        <div className="mx-auto max-w-[1440px] px-6 py-14 md:px-10 md:py-20 xl:px-16">
          <div className="grid grid-cols-12 gap-x-10 gap-y-8">
            <div className="col-span-12 md:col-span-3 xl:col-span-2">
              <p className="micro text-black/50">Headline</p>
            </div>
            <div className="col-span-12 md:col-span-9 xl:col-span-10">
              <p className="max-w-[22ch] text-[clamp(1.9rem,4.6vw,3.9rem)] font-thin leading-[1.08] tracking-[-0.035em]">
                SIMAX answered in{" "}
                <span className="font-normal">0.9 s</span>. The hosted API took{" "}
                <span className="font-normal">1.4 s</span>, and it had the whole internet
                behind it.
              </p>
              <p className="spec mt-8 border-t border-black/15 pt-5 text-black/55">
                Same machine, same prompts, same afternoon · 200 requests each · raw CSV in
                the repo
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
