import { useState } from "react";
import { IconCheck, IconPlus } from "../components/icons";
import { Reveal, Rule } from "../lib/motion";
import { SectionHead } from "../components/ui";
import { sendSupportRequest, type SupportResult } from "../lib/support";

const QUESTIONS: [string, string][] = [
  [
    "Do I need an account?",
    "No. Download it, pull a model, run it. There is nothing to sign up for and no licence key to copy.",
  ],
  [
    "How large are the models?",
    "Between 2.4 GB and 12 GB. S AI 1.3, the default, is 4.6 GB and sits comfortably alongside your work.",
  ],
  [
    "Do I need a discrete GPU?",
    "No. It binds to Metal, CUDA or Vulkan when those exist, and falls back to a quantised CPU path at roughly 14 tok/s.",
  ],
  [
    "What happens when I am offline?",
    "Nothing changes. Prompts, retrieval and tools all run locally. `simax pull` is the only command that touches the network.",
  ],
  [
    "How do updates work?",
    "`simax update` fetches a signed manifest that you approve before anything is written. Models and the runtime version independently, so you can pin either.",
  ],
  [
    "What does it cost?",
    "Nothing. Basic is the only edition and it is free: all three models, the CLI and the SDKs.",
  ],
  [
    "Is there a Pro or Team tier?",
    "No. One build, one feature set. If that ever changes it will be announced before it ships, not after you have paid.",
  ],
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [website, setWebsite] = useState(""); /* honeypot */
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setError(null);
    const res: SupportResult = await sendSupportRequest({ phone, reason, website });
    if (res.ok) {
      setStatus("sent");
      setPhone("");
      setReason("");
      setWebsite("");
    } else {
      setStatus("idle");
      setError(res.reason);
    }
  };

  return (
    <section id="faq" className="scroll-mt-24 pt-36 pb-24 md:pt-52 md:pb-36">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 xl:px-16">
        <SectionHead
          index="08"
          label="Support"
          variant="stacked"
          title={
            <>
              Before you download.
            </>
          }
        />

        <div className="mt-14 md:mt-20">
          <Rule />
          {QUESTIONS.map(([q, a], i) => {
            const isOpen = open === i;
            return (
              <Reveal key={q} delay={i * 70}>
                <div
                  className={`border-b transition-colors duration-500 ${
                    isOpen ? "border-black/15 bg-white text-black" : "border-white/12"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className={`flex w-full items-center justify-between gap-6 px-4 py-6 text-left md:px-6 md:py-7 ${
                      isOpen ? "focus-visible:ring-black/50" : "focus-visible:ring-white/60"
                    }`}
                  >
                    <span className="text-[17px] font-light tracking-[-0.01em] md:text-[22px]">
                      {q}
                    </span>
                    <IconPlus
                      size={19}
                      strokeWidth={1.25}
                      className={`shrink-0 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${
                        isOpen ? "rotate-45 text-black" : "rotate-0 text-white/70"
                      }`}
                    />
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-600 ease-[cubic-bezier(.16,1,.3,1)] ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p
                        className={`max-w-[60ch] px-4 pb-7 text-[16px] font-light leading-[1.7] md:px-6 md:pb-8 ${
                          isOpen ? "text-black/70" : "text-white/60"
                        }`}
                      >
                        {a}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={160} className="mt-16 md:mt-24">
          <div>
            <p className="micro text-white/65">
              Or write <span className="text-white/35">/</span> a person reads it
            </p>
            <div className="mt-5 max-w-[64px]">
              <Rule />
            </div>
          </div>

          <div className="mt-8">
              {status === "sent" ? (
                <div className="w-full overflow-hidden rounded-[24px] bg-[#0A0A0A] p-6 sm:p-8 md:p-10">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/5">
                    <IconCheck size={20} className="text-white" />
                  </span>
                  <p className="mt-6 text-[22px] font-light leading-[1.3] md:text-[26px]">
                    It is on its way.
                  </p>
                  <p className="mt-3 text-[15px] font-light leading-[1.7] text-white/55 md:max-w-[48ch]">
                    A person will call or write back, usually the same working day. If it is urgent,
                    hello@simax.ai reaches the same inbox.
                  </p>
                </div>
              ) : (
                <form onSubmit={submit} className="w-full overflow-hidden rounded-[24px] bg-[#0A0A0A] p-5 sm:p-7 md:p-9">
                  <div className="grid gap-6 md:grid-cols-2">
                    <label className="block">
                      <span className="micro text-white/55">Phone</span>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+351 912 345 678"
                        autoComplete="tel"
                        required
                        className="mt-2.5 w-full border-b border-white/20 bg-transparent pb-2.5 text-[16px] font-light text-white placeholder:text-white/30 transition-colors focus:border-white focus:outline-none"
                      />
                    </label>

                    {/* honeypot: invisible to humans, irresistible to bots */}
                    <input
                      type="text"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      className="absolute left-[-9999px] top-[-9999px] h-px w-px opacity-0"
                    />

                    <label className="block md:col-span-2">
                      <span className="micro text-white/55">What do you need?</span>
                      <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="A sentence or two is plenty."
                        rows={3}
                        required
                        className="mt-2.5 w-full resize-none border-b border-white/20 bg-transparent pb-2.5 text-[16px] font-light leading-[1.6] text-white placeholder:text-white/30 transition-colors focus:border-white focus:outline-none"
                      />
                    </label>
                  </div>

                  {error && (
                    <p className="mt-5 text-[14px] font-light text-[#ff6b61]" role="alert">
                      {error}
                    </p>
                  )}

                  <div className="mt-7 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-[15px] font-light text-white backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 hover:border-white hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {status === "sending" ? "Sending…" : "Send request"}
                    </button>
                    <span className="spec text-white/45 sm:max-w-[34ch]">
                      Goes straight to the support queue. No tickets, no bots.
                    </span>
                  </div>
                </form>
              )}

            <p className="spec mt-6 text-white/55">
              Prefer email? hello@simax.ai. A person answers, usually the same day.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
