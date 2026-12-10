import { IconArrowRight, IconDisk, IconEyeOff, IconShield } from "../components/icons";
import modelsImg from "../assets/models.jpg";
import privacyImg from "../assets/privacy.jpg";
import { Reveal, Rule } from "../lib/motion";
import { SectionHead } from "../components/ui";
import { href } from "../lib/router";

const MODELS = [
  { name: "S AI 2.0", tag: "Long-horizon reasoning", params: "20 B", ctx: "200 K", lat: "1.6 s", quant: "Q5_K_M", rate: 19 },
  { name: "S AI 1.3", tag: "Default assistant", params: "8 B", ctx: "128 K", lat: "0.9 s", quant: "Q4_K_M", rate: 41 },
  { name: "S AI 1.2", tag: "Drafts · autocomplete", params: "3.2 B", ctx: "64 K", lat: "0.4 s", quant: "Q4_K_M", rate: 96 },
];

export function Models() {
  return (
    <section id="models" className="scroll-mt-24 pt-32 pb-24 md:pt-48 md:pb-36">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">
        <SectionHead
          index="04"
          label="Models"
          title={
            <>
              Three models. <span className="text-white/55">One registry.</span>
            </>
          }
          lead="Quantised, benchmarked and signed before it ships. Pin a revision; roll back if you must."
        />

        <Reveal delay={120} className="mt-12 md:mt-16">
          <div
            className="relative h-36 w-full overflow-hidden rounded-[24px] md:h-52"
            style={{
              maskImage: "linear-gradient(to bottom, transparent, #000 45%, #000 75%, transparent)",
              WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 45%, #000 75%, transparent)",
            }}
          >
            <img src={modelsImg} alt="" aria-hidden="true" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/60" />
          </div>
        </Reveal>

        {/* dense hairline table */}
        <div className="mt-12 md:mt-16">
          <div className="hidden grid-cols-12 gap-x-4 pb-4 md:grid md:px-4">
            <div className="micro col-span-4 text-white/55">Model</div>
            <div className="micro col-span-2 text-white/55">Params</div>
            <div className="micro col-span-2 text-white/55">Context</div>
            <div className="micro col-span-2 text-white/55">First token</div>
            <div className="micro col-span-2 text-right text-white/55">Quant</div>
          </div>
          <Rule />

          {MODELS.map((m, i) => (
            <Reveal key={m.name} delay={i * 70}>
              <a
                href={href("download")}
                className="group grid grid-cols-12 items-center gap-x-4 gap-y-2 border-b border-white/15 px-3 py-6 transition-colors duration-400 ease-[cubic-bezier(.16,1,.3,1)] hover:border-black/15 hover:bg-white hover:text-black md:px-4 md:py-7"
              >
                <div className="col-span-12 md:col-span-4">
                  <div className="flex items-baseline gap-3">
                    <span className="text-xl font-light tracking-[-0.02em] md:text-[26px]">{m.name}</span>
                    <span className="spec text-white/45 transition-colors duration-400 group-hover:text-black/55">
                      {m.rate} t/s
                    </span>
                  </div>
                  {/* throughput bar breathes to life on hover */}
                  <div className="mt-2.5 hidden h-[3px] w-full max-w-[180px] overflow-hidden bg-white/10 transition-colors duration-400 group-hover:bg-black/10 md:block">
                    <div
                      className="h-full origin-left scale-x-0 bg-white transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-x-100 group-hover:bg-black"
                      style={{ width: `${Math.round((m.rate / 96) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="col-span-5 spec text-white/70 transition-colors duration-400 group-hover:text-black md:col-span-2">
                  <span className="text-white/55 md:hidden">Params </span>
                  {m.params}
                </div>
                <div className="col-span-7 spec text-white/70 transition-colors duration-400 group-hover:text-black md:col-span-2">
                  <span className="text-white/55 md:hidden">Ctx </span>
                  {m.ctx}
                </div>
                <div className="col-span-5 spec text-white/70 transition-colors duration-400 group-hover:text-black md:col-span-2">
                  <span className="text-white/55 md:hidden">Latency </span>
                  {m.lat}
                </div>
                <div className="col-span-7 flex items-center justify-end gap-4 md:col-span-2">
                  <span className="spec hidden text-white/60 transition-colors duration-400 group-hover:text-black/55 md:inline">
                    {m.quant}
                  </span>
                  <IconArrowRight
                    size={18}
                    strokeWidth={1.25}
                    className="text-white/60 transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:text-black group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </div>
              </a>
            </Reveal>
          ))}


        </div>
      </div>
    </section>
  );
}

const LEDGER = [
  ["Prompts", "Never collected"],
  ["Telemetry", "0 bytes"],
  ["Account", "Not required"],
  ["Network", "Off by default"],
  ["Audit", "SOC 2 Type II · 2025"],
];

const PILLARS = [
  {
    icon: IconShield,
    title: "Nothing is uploaded",
    body: "Prompts, files and embeddings are handled in process memory on your machine. There is no ingestion endpoint for us to reach, let alone for anyone else.",
  },
  {
    icon: IconEyeOff,
    title: "No telemetry, ever",
    body: "Zero analytics SDKs, zero crash pings, zero device identifiers. The runtime is reproducible from source, so you can verify the claim instead of trusting it.",
  },
  {
    icon: IconDisk,
    title: "Sealed model vault",
    body: "Weights are stored encrypted with AES-256-GCM. Keys are generated on device and held in the Secure Enclave or the TPM. Not even SIMAX can read them.",
  },
];

export function Privacy() {
  return (
    <section id="privacy" className="scroll-mt-24 pt-28 pb-24 md:pt-36 md:pb-36">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">
        <SectionHead
          index="06"
          label="Privacy"
          title={
            <>
              Nothing leaves <span className="text-white/55">the room.</span>
            </>
          }
        />

        <div className="mt-14 grid grid-cols-12 gap-x-10 gap-y-12 md:mt-20">
          <div className="col-span-12 lg:col-span-5">
            <Reveal>
              <div className="relative overflow-hidden rounded-[28px]">
                <img
                  src={privacyImg}
                  alt="Edge-lit frosted glass slab on anodised metal"
                  className="h-[300px] w-full object-cover md:h-[420px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-6">
                  <span className="micro text-white/70">Fig. 04 · sealed edge</span>
                  <span className="spec text-white/60">AES-256</span>
                </div>
              </div>
            </Reveal>

            <Reveal delay={140} className="mt-8">
              <div className="rounded-[24px] bg-[#0A0A0A] p-6 md:p-7">
                <p className="micro mb-5 text-white/60">What we receive</p>
                <dl className="space-y-3.5">
                  {LEDGER.map(([k, v]) => (
                    <div key={k} className="flex items-baseline justify-between gap-4 border-b border-white/8 pb-3 last:border-0 last:pb-0">
                      <dt className="spec text-white/65">{k}</dt>
                      <dd className="spec text-white/90">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          </div>

          <div className="col-span-12 lg:col-span-6 lg:col-start-7">
            <Reveal>
              <p className="max-w-[52ch] text-[17px] font-light leading-[1.75] text-white/60 md:text-xl">
                Privacy is not a setting in SIMAX. It is the architecture. The runtime has no HTTP
                client in the inference path, so the question of what we could exfiltrate never
                arises.
              </p>
            </Reveal>

            <div className="mt-10">
              {PILLARS.map((p, i) => {
                const Icon = p.icon;
                return (
                  <Reveal key={p.title} delay={i * 110}>
                    <div className="group border-t border-white/12 py-7 transition-colors duration-500 hover:border-white">
                      <div className="flex items-start gap-5">
                        <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 transition-colors duration-500 group-hover:border-black/15 group-hover:bg-white group-hover:text-black">
                          <Icon size={17} strokeWidth={1.25} className="text-white transition-colors duration-500 group-hover:text-black" />
                        </span>
                        <div>
                          <h3 className="text-xl font-light tracking-[-0.02em] md:text-2xl">{p.title}</h3>
                          <p className="mt-2.5 max-w-[54ch] text-[15px] font-light leading-[1.7] text-white/55">
                            {p.body}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
              <Rule delay={80} />
            </div>

            <Reveal delay={200} className="mt-9">
              <p className="spec leading-[2.2] text-white/50">
                SOC 2 Type II · Nov 2025 · ISO/IEC 27001:2022 · GDPR Art. 25 by design · annual
                penetration test · DPA and sub-processor list on request
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
