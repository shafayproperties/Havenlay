"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { money } from "../components/data";
import { whatsapp } from "@/lib/whatsapp";
import { typeOf } from "./type";

const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "low", label: "Price: low to high" },
  { id: "high", label: "Price: high to low" },
];

const SELECT =
  "rounded-xl border border-white/25 bg-[#0b1f3a] px-3.5 py-2.5 text-sm text-white outline-none focus-visible:border-[#C6A15B]";

const plural = (n, one, many) => `${n} ${Number(n) === 1 ? one : many}`;

function Icon({ className = "h-4 w-4", children }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function StayTile({ stay }) {
  return (
    <Link
      href={`/stays/${stay.slug}`}
      className="group grid overflow-hidden rounded-3xl border border-white/20 bg-[#0b1f3a]/40 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-[#C6A15B]/70 hover:bg-[#0b1f3a]/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A15B] sm:grid-cols-[42%_1fr]"
    >
      {/* Photo */}
      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-auto sm:min-h-[270px]">
        <img
          src={stay.image}
          alt={`${stay.name}, ${stay.location}`}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#081423]/60 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-[#081423]/30" />
        {stay.tag && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[#0B1F3A]">
            {stay.tag}
          </span>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-['Playfair_Display',serif] text-2xl leading-tight text-white">
            {stay.name}
          </h3>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E4D2A8]/40 px-2.5 py-1 text-[10px] font-bold text-[#E4D2A8]">
            <Icon className="h-3 w-3">
              <path d="m5 12 4 4L19 6" />
            </Icon>
            Verified
          </span>
        </div>

        <p className="m-0 flex items-center gap-1.5 text-sm text-white/70">
          <Icon className="h-4 w-4 text-[#C6A15B]">
            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
          </Icon>
          {stay.location}
        </p>

        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {[
            plural(stay.bed, "bed", "beds"),
            plural(stay.bath, "bath", "baths"),
            plural(stay.guests, "guest", "guests"),
          ].map((t) => (
            <li
              key={t}
              className="rounded-full border border-white/20 px-3 py-1 text-xs text-white/85"
            >
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-end justify-between border-t border-white/15 pt-4">
          <div>
            <span className="font-['Playfair_Display',serif] text-2xl text-[#E3C27A]">
              {money(stay.price)}
            </span>{" "}
            <span className="text-xs text-white/65">/ night</span>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-full border border-white/30 text-white transition duration-300 group-hover:-rotate-45 group-hover:border-[#C6A15B] group-hover:bg-[#C6A15B] group-hover:text-[#0B1F3A]">
            <Icon className="h-4 w-4">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </Icon>
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function StaysExplorer({ stays, initial = {} }) {
  const [query, setQuery] = useState(initial.q || "");
  const [type, setType] = useState(initial.type || "All");
  const [budget, setBudget] = useState(initial.budget || "");
  const [guests, setGuests] = useState("");
  const [sort, setSort] = useState("featured");

  // Only property types that exist in your data get a chip
  const types = useMemo(() => ["All", ...new Set(stays.map(typeOf))], [stays]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = stays.filter(
      (s) =>
        (type === "All" || typeOf(s) === type) &&
        (!budget || Number(s.price) <= Number(budget)) &&
        (!guests || Number(s.guests) >= Number(guests)) &&
        (!q || `${s.name} ${s.location}`.toLowerCase().includes(q))
    );
    if (sort === "low") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [stays, query, type, budget, guests, sort]);

  const reset = () => {
    setQuery("");
    setType("All");
    setBudget("");
    setGuests("");
    setSort("featured");
  };

  return (
    <div className="flex w-full flex-col gap-10 px-[clamp(1rem,4vw,4rem)] pb-24 pt-36">
      {/* Heading */}
      <header className="flex max-w-3xl flex-col gap-5">
        <div className="flex items-center gap-3">
          <span className="h-px w-10 bg-[#C6A15B]" />
          <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E4D2A8]">
            All stays
          </span>
        </div>
        <h1 className="font-['Playfair_Display',serif] text-5xl leading-[1.02] tracking-tight text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.5)] sm:text-6xl lg:text-7xl">
          Find your <em className="italic text-[#E3C27A]">stay.</em>
        </h1>
        <p className="m-0 max-w-xl text-base leading-relaxed text-white/80">
          Every home is vetted, photographed in person and backed by the Havenlay team.
        </p>
      </header>

      {/* Filter bar: glass, and it stays under the nav while you scroll */}
      <div className="sticky top-24 z-20 flex flex-col gap-3 rounded-2xl border border-white/20 bg-[#0b1f3a]/55 p-3 shadow-[0_20px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl lg:flex-row lg:flex-wrap lg:items-center">
        <label className="relative flex flex-1 items-center rounded-xl border border-white/20 bg-white/5 focus-within:border-[#C6A15B]">
          <span className="sr-only">Search by name or area</span>
          <Icon className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#C6A15B]">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </Icon>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or area"
            className="w-full border-0 bg-transparent py-3 pl-10 pr-3 text-sm text-white outline-none placeholder:text-white/60"
          />
        </label>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
          {types.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={type === t}
              onClick={() => setType(t)}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A15B] ${
                type === t
                  ? "border-[#C6A15B] bg-[#C6A15B] text-[#0B1F3A]"
                  : "border-white/25 bg-transparent text-white/80 hover:bg-white/10"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <label className="flex items-center">
          <span className="sr-only">Budget per night</span>
          <select
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className={SELECT}
          >
            <option value="" className="bg-white text-slate-900">Any budget</option>
            <option value="150000" className="bg-white text-slate-900">Up to ₦150k</option>
            <option value="250000" className="bg-white text-slate-900">Up to ₦250k</option>
          </select>
        </label>

        <label className="flex items-center">
          <span className="sr-only">Number of guests</span>
          <select
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            className={SELECT}
          >
            <option value="" className="bg-white text-slate-900">Any guests</option>
            {[1, 2, 4, 6, 8].map((n) => (
              <option key={n} value={n} className="bg-white text-slate-900">
                {n}+ guests
              </option>
            ))}
          </select>
        </label>

        <label className="relative flex items-center">
          <span className="sr-only">Sort stays</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-full appearance-none rounded-xl border border-white/25 bg-white/10 py-2.5 pl-3.5 pr-9 text-sm text-white outline-none focus-visible:border-[#C6A15B] lg:w-auto"
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id} className="bg-white text-slate-900">
                {s.label}
              </option>
            ))}
          </select>
          <Icon className="pointer-events-none absolute right-3 h-4 w-4 text-white/80">
            <path d="m6 9 6 6 6-6" />
          </Icon>
        </label>
      </div>

      <p aria-live="polite" className="m-0 -mb-4 text-sm text-white/70">
        {plural(results.length, "stay", "stays")}
      </p>

      {/* Results */}
      {results.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {results.map((s) => (
            <StayTile key={s.id} stay={s} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-start gap-4 rounded-3xl border border-white/20 bg-[#0b1f3a]/45 p-8 backdrop-blur-xl">
          <h2 className="font-['Playfair_Display',serif] text-3xl text-white">
            Nothing matches that yet.
          </h2>
          <p className="m-0 text-sm text-white/70">
            Try a different area or clear the filters.
          </p>
          <button
            type="button"
            onClick={reset}
            className="rounded-xl border-0 bg-[#C6A15B] px-5 py-3 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#d4b06a]"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Concierge nudge */}
      <div className="flex flex-col gap-4 rounded-3xl border border-white/20 bg-[#0b1f3a]/45 p-6 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="m-0 font-['Playfair_Display',serif] text-xl text-white">
            Not sure which one fits?
          </p>
          <p className="m-0 text-sm text-white/70">
            Tell our concierge your dates and group, and we will match you.
          </p>
        </div>
        <a
          href={whatsapp.stayMatch({ type, area: query.trim(), budget, guests })}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-[#C6A15B] px-6 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#d4b06a]"
        >
          Chat on WhatsApp
        </a>
      </div>
    </div>
  );
}