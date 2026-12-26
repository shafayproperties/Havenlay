import Link from "next/link";
import { ADDONS, money } from "../components/data";

export const metadata = {
  title: "Concierge | Shafay Properties",
  description:
    "Airport pickup, a private chef or executive security, arranged for you before you land.",
};

const SERIF = "font-['Playfair_Display',serif]";

// Glass panel. Opacity matches the stays tiles (/45) so both pages blend the same.
const PANEL =
  "rounded-3xl border border-white/20 bg-[#0B1F3A]/45 backdrop-blur-xl";

const WHATSAPP =
  "https://wa.me/2348000000000?text=" +
  encodeURIComponent("Hi Shafay, I'd like to ask about your concierge services.");

const STEPS = [
  {
    title: "Pick your stay",
    text: "Browse verified shortlets across Lagos and choose the one that fits.",
  },
  {
    title: "Add your services",
    text: "Airport pickup, a private chef or executive security, added when you book.",
  },
  {
    title: "We confirm with your host",
    text: "Before you arrive, Shafay notifies your host and confirms consent for the service on their premises.",
  },
  {
    title: "Arrive. It is ready.",
    text: "From the tarmac to your table, everything is already arranged.",
  },
];

function Icon({ className = "h-5 w-5", children }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function AddonIcon({ name, className }) {
  return (
    <Icon className={className}>
      {name === "plane" && <path d="M2 16l20-6-20-6 6 6-6 6z" />}
      {name === "chef" && (
        <path d="M7 21h10M6 9a4 4 0 1 1 4-4 4 4 0 0 1 4 0 4 4 0 1 1 4 4v6H6V9z" />
      )}
      {name === "shield" && <path d="M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6l8-4z" />}
      {!["plane", "chef", "shield"].includes(name) && <path d="m5 12 4 4L19 6" />}
    </Icon>
  );
}

export default function ConciergePage() {
  return (
    <main className="relative isolate min-h-screen text-white">
      {/* Full-page background photo. Swap /vill.png for any image in /public. */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-20 bg-[url('/lag.png')] bg-cover bg-center"
      />
      {/* Navy blend. No spaces inside rgba() or Tailwind drops the class. */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,20,35,0.72)_0%,rgba(8,20,35,0.6)_45%,rgba(8,20,35,0.93)_100%)]"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-[radial-gradient(60%_45%_at_15%_0%,rgba(31,79,209,0.38),transparent)]"
      />

      <div className="flex flex-col gap-24 px-[clamp(1rem,4vw,4rem)] pb-28 pt-36">
        {/* HERO */}
        <section className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <div className="flex flex-col gap-6">
            <nav aria-label="Breadcrumb" className="text-sm text-white/70">
              <Link href="/" className="hover:text-white">
                Home
              </Link>
              <span className="px-2">/</span>
              <span className="text-white">Concierge</span>
            </nav>

            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-[#C6A15B]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E4D2A8]">
                Shafay Concierge
              </span>
            </div>

            <h1
              className={`${SERIF} max-w-4xl text-5xl leading-[1.02] tracking-tight [text-shadow:0_4px_40px_rgba(0,0,0,0.55)] sm:text-7xl lg:text-8xl`}
            >
              Every detail, <em className="italic text-[#E3C27A]">handled.</em>
            </h1>

            <p className="m-0 max-w-xl text-lg leading-relaxed text-white/80">
              From the tarmac to your table. Add airport pickup, a private chef or
              executive security to any Shafay stay.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/stays"
                className="inline-flex h-12 items-center rounded-xl bg-[#C6A15B] px-6 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#d4b06a]"
              >
                Browse stays →
              </Link>
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-md transition hover:border-[#C6A15B] hover:text-[#E3C27A]"
              >
                Ask the concierge
              </a>
            </div>
          </div>

          {/* At a glance */}
          <aside className={`${PANEL} hidden flex-col gap-5 p-7 lg:flex`}>
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E4D2A8]">
              What we arrange
            </span>
            <ul className="m-0 flex list-none flex-col gap-4 p-0">
              {ADDONS.map((a) => (
                <li key={a.id} className="flex items-center gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#1F4FD1] text-white shadow-[0_8px_24px_rgba(31,79,209,0.45)]">
                    <AddonIcon name={a.icon} className="h-5 w-5" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <b className="text-sm font-semibold">{a.name}</b>
                    <span className="text-xs text-white/60">{a.unit}</span>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-[#E3C27A]">
                    {money(a.price)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="m-0 border-t border-white/10 pt-4 text-xs text-white/55">
              Added to any Shafay stay.
            </p>
          </aside>
        </section>

        {/* SERVICES */}
        <section className="flex flex-col gap-10">
          <div className="flex max-w-2xl flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-[#C6A15B]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E4D2A8]">
                The services
              </span>
            </div>
            <h2 className={`${SERIF} text-4xl leading-tight sm:text-5xl`}>
              Choose what you <em className="italic text-[#E3C27A]">need.</em>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {ADDONS.map((a, i) => (
              <article
                key={a.id}
                className={`${PANEL} group relative flex flex-col gap-6 overflow-hidden p-8 transition duration-300 hover:-translate-y-1 hover:border-[#C6A15B]/70 hover:bg-[#0B1F3A]/60`}
              >
                {/* Giant faint number */}
                <span
                  aria-hidden="true"
                  className={`${SERIF} pointer-events-none absolute -right-3 -top-8 select-none text-[10rem] leading-none text-white/[0.05]`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                {/* Gold line that draws in on hover */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-[#C6A15B] transition duration-500 group-hover:scale-x-100"
                />

                <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-[#1F4FD1] text-white shadow-[0_10px_30px_rgba(31,79,209,0.5)]">
                  <AddonIcon name={a.icon} className="h-6 w-6" />
                </span>

                <div className="relative flex flex-col gap-3">
                  <h3 className={`${SERIF} text-3xl leading-tight`}>{a.name}</h3>
                  <p className="m-0 text-sm leading-relaxed text-white/70">{a.desc}</p>
                </div>

                <div className="relative mt-auto flex items-end justify-between gap-3 border-t border-white/10 pt-5">
                  <div className="flex flex-col">
                    <span className={`${SERIF} text-3xl text-[#E3C27A]`}>{money(a.price)}</span>
                    <span className="text-xs text-white/60">{a.unit}</span>
                  </div>
                  <Link
                    href="/stays"
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-white/30 px-4 text-xs font-semibold text-white transition group-hover:border-[#C6A15B] group-hover:bg-[#C6A15B] group-hover:text-[#0B1F3A]"
                  >
                    Add to a stay
                    <Icon className="h-4 w-4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </Icon>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className={`${PANEL} flex flex-col gap-12 p-8 sm:p-12`}>
          <div className="flex max-w-2xl flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-[#C6A15B]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E4D2A8]">
                How it works
              </span>
            </div>
            <h2 className={`${SERIF} text-4xl leading-tight sm:text-5xl`}>
              From booking to <em className="italic text-[#E3C27A]">arrival.</em>
            </h2>
          </div>

          <ol className="m-0 grid list-none grid-cols-1 gap-0 p-0 lg:grid-cols-4 lg:gap-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-5 lg:flex-col lg:gap-6">
                <div className="flex shrink-0 flex-col items-center lg:flex-row">
                  <span
                    className={`${SERIF} grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#C6A15B] bg-[#0B1F3A] text-lg text-[#E3C27A]`}
                  >
                    {i + 1}
                  </span>
                  {i < STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="mt-2 block w-px flex-1 bg-gradient-to-b from-[#C6A15B]/60 to-transparent lg:ml-3 lg:mt-0 lg:h-px lg:w-auto lg:bg-gradient-to-r"
                    />
                  )}
                </div>
                <div className="flex flex-col gap-2 pb-8 lg:pb-0">
                  <h3 className={`${SERIF} text-xl`}>{s.title}</h3>
                  <p className="m-0 text-sm leading-relaxed text-white/70">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>

          {/* Protection note */}
          <div className="flex flex-col gap-5 rounded-2xl border border-[#1F4FD1]/60 bg-[#1F4FD1]/15 p-6 sm:flex-row sm:items-start">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#1F4FD1] text-white">
              <Icon className="h-6 w-6">
                <path d="M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6l8-4z" />
              </Icon>
            </span>
            <div className="flex flex-col gap-2">
              <b className="text-base font-semibold text-white">
                Protecting both guest and host
              </b>
              <p className="m-0 text-sm leading-relaxed text-white/75">
                All concierge services are arranged and managed by Shafay Properties
                Ltd. Before your arrival, we notify your host and confirm consent for
                the service on their premises. This protects both guest and host, and
                ensures a smooth, discreet experience from start to finish.
              </p>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section
          className={`${PANEL} flex flex-col items-center gap-6 px-6 py-14 text-center sm:px-12`}
        >
          <h2 className={`${SERIF} max-w-3xl text-4xl leading-tight sm:text-6xl`}>
            Ready to travel <em className="italic text-[#E3C27A]">differently?</em>
          </h2>
          <p className="m-0 max-w-md text-base text-white/75">
            Pick a stay and add your services when you book.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/stays"
              className="inline-flex h-12 items-center rounded-xl bg-[#C6A15B] px-7 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#d4b06a]"
            >
              Browse stays →
            </Link>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center rounded-xl border border-white/30 px-7 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Chat on WhatsApp
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}