import { Link } from "react-router-dom";

const sections = [
  {
    id: "authenticity",
    title: "1. Authenticity — real humans only",
    body: [
      "Simaxa exists for real people. Fake accounts, bots, purchased followers, and impersonation are not tolerated — ever.",
      "One person, one account. Accounts must be registered with a real email address you control, and the address must be verified before you can post, comment or follow.",
      "Usernames must be human-readable (letters, numbers, periods, underscores). Impersonating public figures, brands, or other people is prohibited.",
      "Automated posting, scraping, and any form of bot activity violate these rules and will result in immediate suspension.",
    ],
  },
  {
    id: "content",
    title: "2. Content standards",
    body: [
      "Post content you created yourself or have the right to share. Respect copyright — we respond to valid takedown notices.",
      "No nudity, sexual violence, hate speech, harassment, threats, promotion of self-harm, or content that endangers minors.",
      "No scam content: phishing, financial fraud, malware links, or deceptive claims of any kind.",
      "Graphic violence and gore are removed; newsworthy exceptions are judged case by case by moderators.",
    ],
  },
  {
    id: "respect",
    title: "3. Respect & safety",
    body: [
      "Do not harass, stalk, or dogpile other people. Private information (doxxing) is removed on sight and may be reported to authorities.",
      "If someone makes you uncomfortable, block them and report them — reports are reviewed by human moderators, not bots.",
      "Content involving minors must comply with the law in every applicable jurisdiction.",
    ],
  },
  {
    id: "security",
    title: "4. How we protect the platform",
    body: [
      "Passwords are hashed with bcrypt (cost 12). We never store or log plain-text passwords.",
      "Sessions use short-lived access tokens plus rotating, revocable refresh tokens stored server-side as hashes.",
      "Every write endpoint is rate-limited and origin-checked; uploads are restricted to small raster images with randomized names.",
      "The service enforces strict input validation on every field, and security headers (CSP, frame denial, MIME sniffing protection) are on by default.",
      "Found a vulnerability? Email security@simaxa.example — we fix critical issues before publishing advisories.",
    ],
  },
  {
    id: "enforcement",
    title: "5. Enforcement ladder",
    body: [
      "First offence (minor): warning and content removal.",
      "Repeated offences: temporary suspension (content hidden, posting disabled).",
      "Severe offences (hate, violence, exploitation, scams): immediate and permanent ban.",
      "Moderators may hide any post or comment that is under review; hidden content disappears from every feed instantly.",
      "You can appeal any decision by replying to the enforcement email within 30 days.",
    ],
  },
  {
    id: "privacy",
    title: "6. Privacy & data",
    body: [
      "We collect only what the product needs: your credentials, profile, and the content you post. Your email is never shown publicly.",
      "We do not sell personal data. Ever.",
      "You can delete your account and its content at any time from Settings; removal is permanent and irreversible.",
      "Uploaded images are stored with randomized filenames and served with strict content-security policy headers.",
    ],
  },
];

export function Rules() {
  return (
    <div className="max-w-[720px] mx-auto px-4 py-6 sm:py-10">
      <div className="flex items-center gap-3 mb-1">
        <span className="size-10 rounded-xl brand-gradient grid place-items-center shrink-0">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3.5 5 6v5.5c0 4.4 3 7.4 7 9 4-1.6 7-4.6 7-9V6l-7-2.5Z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        </span>
        <h1 className="text-2xl font-semibold">Rules &amp; Safety</h1>
      </div>
      <p className="text-sub leading-relaxed mt-2">
        Simaxa is strict by design: strict rules, strict verification, strict security. By using the
        platform you agree to everything below. These rules are enforced by human moderators with
        tools that act in seconds, not days.
      </p>

      <nav className="mt-5 flex flex-wrap gap-2 text-[13px]">
        {sections.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="rounded-full border border-line bg-white px-3 py-1.5 hover:border-muted">
            {s.title.split(" — ")[0].replace(/^\d+\.\s/, "")}
          </a>
        ))}
      </nav>

      <div className="mt-8 space-y-8">
        {sections.map((s) => (
          <section key={s.id} id={s.id} className="scroll-mt-24 bg-white border border-line rounded-2xl p-6">
            <h2 className="text-lg font-semibold">{s.title}</h2>
            <ul className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-sub">
              {s.body.map((p, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="text-brand mt-1.5 size-1.5 rounded-full bg-brand shrink-0" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-8 rounded-2xl brand-gradient text-white p-6 text-center">
        <p className="font-semibold">See something that breaks the rules?</p>
        <p className="text-sm text-white/85 mt-1">Every post, comment and profile has a Report button. Human moderators review every report.</p>
        <Link to="/" className="inline-block mt-4 rounded-full bg-white text-ink text-sm font-semibold px-5 py-2.5">
          Back to Simaxa
        </Link>
      </div>
    </div>
  );
}

export default Rules;
