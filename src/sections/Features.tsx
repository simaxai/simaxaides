import { Reveal } from "../lib/motion";
import { SectionHead } from "../components/ui";
import { IconBolt, IconChip, IconLayers, IconLock, IconOffline, IconTerminal } from "../components/icons";

const FEATURES = [
  {
    icon: IconChip,
    title: "Inference on your silicon",
    body: "The runtime binds to Metal, CUDA or ANE. Nothing is queued to a data centre, because there is none.",
    meta: "Metal · CUDA · ANE",
  },
  {
    icon: IconOffline,
    title: "Works with the plug pulled",
    body: "Full functionality at 35,000 feet or in a SCIF. Airplane mode is not a degraded mode.",
    meta: "Offline-first",
  },
  {
    icon: IconLock,
    title: "Encrypted model vault",
    body: "Weights sealed with AES-256-GCM. Keys stay in the Secure Enclave or the TPM.",
    meta: "AES-256-GCM",
  },
  {
    icon: IconBolt,
    title: "0.9 seconds to first token",
    body: "Speculative decoding and a 4-bit KV cache hold latency flat from the first message to the hundredth.",
    meta: "P95 · 1.4 s",
  },
  {
    icon: IconLayers,
    title: "Retrieval and tools",
    body: "Point it at a folder. Chunking, embedding and reranking run locally against your own index.",
    meta: "Local RAG",
  },
  {
    icon: IconTerminal,
    title: "One command",
    body: "`simax run s-ai-1.3` in a terminal, or the SDK in Python, C# and TypeScript.",
    meta: "CLI · SDK",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-24 pt-28 md:pt-36">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">
        <SectionHead
          index="02"
          label="Features"
          title={
            <>
              The same models the cloud runs, <span className="text-white/55">on your own machine.</span>
            </>
          }
        />

        <div className="mt-14 grid gap-4 sm:grid-cols-2 md:mt-20 lg:grid-cols-3 md:gap-5">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <Reveal
                key={f.title}
                delay={(i % 3) * 110 + Math.floor(i / 3) * 60}
                className={i === 0 ? "sm:col-span-2" : undefined}
              >
                <article
                  className={`group flex h-full flex-col rounded-[28px] bg-[#0A0A0A] p-7 transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-1 hover:bg-white hover:text-black md:p-8 ${
                    i === 0 ? "md:p-9" : ""
                  }`}
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:border-black/15 group-hover:bg-black/5 group-hover:rotate-6">
                    <Icon
                      size={18}
                      strokeWidth={1.25}
                      className="text-white transition-colors duration-500 group-hover:text-black"
                    />
                  </span>

                  <h3
                    className={`mt-7 font-light leading-[1.2] tracking-[-0.02em] ${
                      i === 0 ? "text-[26px] md:text-[34px]" : "text-[22px]"
                    }`}
                  >
                    {f.title}
                  </h3>
                  <p
                    className={`mt-3.5 font-light leading-[1.7] text-white/55 transition-colors duration-500 group-hover:text-black/65 ${
                      i === 0 ? "max-w-[46ch] text-[16px] md:text-[17px]" : "text-[15px]"
                    }`}
                  >
                    {f.body}
                  </p>

                  <div
                    aria-hidden="true"
                    className="mt-auto h-px w-full origin-left scale-x-0 bg-current opacity-25 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-x-100"
                    style={{ paddingTop: "1.75rem" }}
                  />


                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
