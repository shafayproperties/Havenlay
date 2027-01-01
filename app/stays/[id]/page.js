"use client";
import { use, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { notFound } from "next/navigation";
import { STAYS, getStayBySlug, ADDONS, money } from "../../components/data";
import BookingModal from "../../components/BookingModal";
import { whatsappLink } from "@/lib/whatsapp";

const plural = (n, one, many) => `${n} ${Number(n) === 1 ? one : many}`;

// Reusable glass panel
const PANEL =
  "rounded-3xl border border-white/15 bg-[#1A1511]/70 p-6 backdrop-blur-xl sm:p-8";

const SERIF = "font-['Playfair_Display',serif]";

const FIELD =
  "h-11 w-full rounded-xl border border-white/20 bg-white/5 px-3 text-sm text-white outline-none [color-scheme:dark] focus:border-[#C6A15B]";

const LABEL = "text-[10px] font-bold uppercase tracking-[0.18em] text-white/60";

// A line in the price breakdown
function Row({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="text-white/75">{label}</span>
      <span className="shrink-0 font-semibold tabular-nums text-white">{value}</span>
    </div>
  );
}

const nightsBetween = (a, b) => {
  if (!a || !b) return 0;
  const n = Math.round((new Date(b) - new Date(a)) / 86400000);
  return n > 0 ? n : 0;
};

const fmtDate = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });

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

function AddonIcon({ name }) {
  return (
    <Icon className="h-5 w-5">
      {name === "plane" && <path d="M2 16l20-6-20-6 6 6-6 6z" />}
      {name === "chef" && (
        <path d="M7 21h10M6 9a4 4 0 1 1 4-4 4 4 0 0 1 4 0 4 4 0 1 1 4 4v6H6V9z" />
      )}
      {name === "shield" && <path d="M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6l8-4z" />}
      {!["plane", "chef", "shield"].includes(name) && <path d="m5 12 4 4L19 6" />}
    </Icon>
  );
}

const ROUND_BTN =
  "grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-[#1A1511]/60 text-white backdrop-blur-md transition hover:border-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#1A1511]";

function PlayIcon({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}

/* Pop-up viewer: big photo or video, arrows, thumbnails. Opens from the "View" button. */
function GalleryModal({ media, name, onClose }) {
  const [active, setActive] = useState(0);
  const closeRef = useRef(null);

  const count = media.length;
  const current = media[active];
  const hasVideo = media[0]?.type === "video";
  const labelFor = (m, i) =>
    m.type === "video" ? "Video tour" : `Photo ${hasVideo ? i : i + 1}`;

  const go = useCallback((d) => setActive((i) => (i + d + count) % count), [count]);

  // Lock page scroll, focus the close button, Escape closes, arrow keys move
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [go, onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${name} photos and video`}
      className="fixed inset-0 z-[80] flex flex-col bg-[#100C09]/95 text-white backdrop-blur-md"
    >
      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-8 sm:py-5">
        <div className="flex min-w-0 flex-col">
          <span className={`${SERIF} truncate text-lg sm:text-xl`}>{name}</span>
          <span className="text-xs text-white/60" aria-live="polite">
            {labelFor(current, active)} · {active + 1} / {count}
          </span>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className={ROUND_BTN}
        >
          <Icon className="h-5 w-5">
            <path d="M6 6l12 12M18 6 6 18" />
          </Icon>
        </button>
      </div>

      {/* Viewer */}
      <div
        onClick={onClose}
        className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex max-h-full max-w-full items-center justify-center"
        >
          {current.type === "video" ? (
            <video
              key={current.src}
              src={current.src}
              poster={current.poster}
              controls
              playsInline
              preload="metadata"
              className="max-h-[calc(100dvh-240px)] max-w-full rounded-2xl bg-black"
            />
          ) : (
            <img
              key={current.src}
              src={current.src}
              alt={`${name}, ${labelFor(current, active).toLowerCase()}`}
              className="max-h-[calc(100dvh-240px)] max-w-full rounded-2xl object-contain"
            />
          )}
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(-1);
              }}
              aria-label="Previous"
              className={`${ROUND_BTN} absolute left-3 top-1/2 -translate-y-1/2 sm:left-6`}
            >
              <Icon className="h-5 w-5">
                <path d="m15 6-6 6 6 6" />
              </Icon>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(1);
              }}
              aria-label="Next"
              className={`${ROUND_BTN} absolute right-3 top-1/2 -translate-y-1/2 sm:right-6`}
            >
              <Icon className="h-5 w-5">
                <path d="m9 6 6 6-6 6" />
              </Icon>
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {count > 1 && (
        <div className="overflow-x-auto px-4 pb-5 pt-3 sm:px-8">
          <div className="mx-auto flex w-max gap-3">
            {media.map((m, i) => (
              <button
                key={`${i}-${m.src}`}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show ${labelFor(m, i).toLowerCase()}`}
                aria-current={i === active}
                className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 bg-transparent p-0 transition sm:h-[72px] sm:w-28 ${
                  i === active
                    ? "border-[#C6A15B]"
                    : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <img
                  src={m.type === "video" ? m.poster : m.src}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                {m.type === "video" && (
                  <span className="absolute inset-0 grid place-items-center bg-black/35">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-[#C6A15B] text-[#1A1511]">
                      <PlayIcon className="h-3 w-3" />
                    </span>
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}

export default function StayPage({ params }) {
  // Next 15+: `params` is a Promise, even in client components.
  const { id } = use(params);

  const stay = getStayBySlug(id);
  const [booking, setBooking] = useState(false);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [picked, setPicked] = useState([]);
  const [today, setToday] = useState("");
  const [galleryOpen, setGalleryOpen] = useState(false);
  const closeGallery = useCallback(() => setGalleryOpen(false), []);

  useEffect(() => {
    setToday(new Date().toISOString().slice(0, 10));
  }, []);

  if (!stay) notFound();

  const toggleAddon = (addonId) =>
    setPicked((p) => (p.includes(addonId) ? p.filter((x) => x !== addonId) : [...p, addonId]));

  const onCheckIn = (v) => {
    setCheckIn(v);
    if (checkOut && checkOut <= v) setCheckOut("");
  };

  const features = stay.features ?? [];
  const more = STAYS.filter((s) => s.slug !== stay.slug).slice(0, 3);

  // ---- Price: nightly rate x nights, plus any concierge services they add ----
  const nights = nightsBetween(checkIn, checkOut);
  const stayCost = Number(stay.price) * nights;
  const maxGuests = Math.max(1, Number(stay.guests) || 1);

  // Add-ons billed "per day / per night" scale with the stay; everything else is charged once
  const addonLines = ADDONS.filter((a) => picked.includes(a.id)).map((a) => {
    const scales = /night|day/i.test(a.unit || "");
    const qty = scales ? Math.max(nights, 1) : 1;
    return { a, scales, qty, cost: Number(a.price) * qty };
  });
  const addonsTotal = addonLines.reduce((sum, l) => sum + l.cost, 0);
  const total = stayCost + addonsTotal;

  const waLines = [`Hello Havenlay,\n\nI'd like to book ${stay.name} (${stay.location}).`];
  if (nights > 0) {
    waLines.push(
      `Dates: ${fmtDate(checkIn)} to ${fmtDate(checkOut)} (${plural(nights, "night", "nights")}), ${plural(guests, "guest", "guests")}.`
    );
  }
  if (addonLines.length) waLines.push(`Add-ons: ${addonLines.map((l) => l.a.name).join(", ")}.`);
  if (nights > 0) waLines.push(`Estimated total: ${money(total)}.`);
  waLines.push("\nPlease confirm availability and tell me how to pay. Thank you.");
  const waHref = whatsappLink(waLines.join("\n"));

  // Photos come from stay.gallery (array of image paths), the clip from stay.video.
  // With neither, the pop-up simply shows the cover image.
  const photos = stay.gallery?.length ? stay.gallery : [stay.image];
  const media = [
    ...(stay.video ? [{ type: "video", src: stay.video, poster: stay.image }] : []),
    ...photos.map((src) => ({ type: "image", src })),
  ];

  return (
    <main className="relative isolate min-h-screen text-white">
      {/* This stay's own photo is the page background, so every stay looks different */}
      <img
        src={stay.image}
        alt=""
        aria-hidden="true"
        className="fixed inset-0 -z-20 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-[linear-gradient(180deg,rgba(16,12,9,0.55)_0%,rgba(16,12,9,0.15)_35%,rgba(16,12,9,0.55)_100%)]"
      />

      {/* HERO */}
      <section className="relative flex min-h-[92vh] flex-col justify-end px-[clamp(1rem,4vw,4rem)] pb-14 pt-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#100C09]/85 via-[#100C09]/20 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#100C09]/55 to-transparent"
        />

        <nav aria-label="Breadcrumb" className="relative mb-auto text-sm text-white/75">
          <Link href="/" className="hover:text-white">Home</Link>
          <span className="px-2">/</span>
          <Link href="/stays" className="hover:text-white">Stays</Link>
          <span className="px-2">/</span>
          <span className="text-white">{stay.name}</span>
        </nav>

        <div className="relative flex max-w-4xl flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            {stay.tag && (
              <span className="rounded-full bg-[#C6A15B] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#1A1511]">
                {stay.tag}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-md">
              <Icon className="h-3 w-3 text-[#E3C27A]">
                <path d="m5 12 4 4L19 6" />
              </Icon>
              Verified
            </span>
          </div>

          <h1
            className={`${SERIF} text-5xl leading-[1.02] tracking-tight [text-shadow:0_4px_40px_rgba(0,0,0,0.55)] sm:text-7xl lg:text-8xl`}
          >
            {stay.name}
          </h1>

          <p className="m-0 flex items-center gap-2 text-lg text-white/85">
            <Icon className="h-5 w-5 text-[#E3C27A]">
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
                className="rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm text-white backdrop-blur-md"
              >
                {t}
              </li>
            ))}
          </ul>

          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-3">
            <button
              type="button"
              onClick={() => setGalleryOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 py-2 pl-4 pr-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-[#C6A15B] hover:text-[#E3C27A]"
            >
              <Icon className="h-4 w-4 text-[#E3C27A]">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <circle cx="9" cy="10" r="1.5" />
                <path d="m21 16-5-5-8 8" />
              </Icon>
              {stay.video ? "View photos & video" : "View photos"}
              <span className="rounded-full bg-[#C6A15B] px-2 py-0.5 text-[10px] font-bold text-[#1A1511]">
                {media.length}
              </span>
            </button>

            <a
              href="#details"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/70 transition hover:text-[#E3C27A]"
            >
              See the details
              <Icon className="h-4 w-4">
                <path d="m6 9 6 6 6-6" />
              </Icon>
            </a>
          </div>
        </div>
      </section>

      {/* DETAILS + BOOKING */}
      <section
        id="details"
        className="scroll-mt-24 px-[clamp(1rem,4vw,4rem)] pb-28 pt-6 lg:pb-20"
      >
        <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:items-start">
          <div className="flex flex-col gap-6">
            {/* About */}
            <div className={`${PANEL} flex flex-col gap-4`}>
              <div className="flex items-center gap-3">
                <span className="h-px w-10 bg-[#C6A15B]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E4D2A8]">
                  About this stay
                </span>
              </div>
              <h2 className={`${SERIF} text-3xl sm:text-4xl`}>The details.</h2>
              <p className="m-0 text-base leading-relaxed text-white/80">{stay.desc}</p>
            </div>

            {/* Included */}
            {features.length > 0 && (
              <div className={`${PANEL} flex flex-col gap-5`}>
                <h3 className={`${SERIF} text-2xl`}>What&apos;s included</h3>
                <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
                  {features.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-sm text-white/85">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#C6A15B]/20 text-[#E3C27A]">
                        <Icon className="h-3.5 w-3.5">
                          <path d="m5 12 4 4L19 6" />
                        </Icon>
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Concierge */}
            <div id="concierge" className={`${PANEL} flex scroll-mt-24 flex-col gap-5`}>
              <div className="flex flex-col gap-2">
                <h3 className={`${SERIF} text-2xl`}>Concierge add-ons</h3>
                <p className="m-0 text-sm text-white/65">
                  Tap Add and it goes straight into your total. Arranged by Havenlay for the
                  duration of your stay. Your host will be notified.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                {ADDONS.map((a) => {
                  const on = picked.includes(a.id);
                  return (
                    <div
                      key={a.id}
                      className={`flex flex-wrap items-center gap-4 rounded-2xl border p-4 transition ${
                        on
                          ? "border-[#C6A15B]/70 bg-[#C6A15B]/10"
                          : "border-white/10 bg-white/5"
                      }`}
                    >
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#C6A15B]/15 text-[#C6A15B]">
                        <AddonIcon name={a.icon} />
                      </span>
                      <div className="flex min-w-0 flex-1 basis-40 flex-col gap-0.5">
                        <b className="text-sm font-semibold text-white">{a.name}</b>
                        <span className="text-xs text-white/60">{a.desc}</span>
                      </div>
                      <span className="shrink-0 text-right text-sm font-bold text-[#E3C27A]">
                        {money(a.price)}
                        {a.unit && (
                          <small className="block text-[11px] font-normal text-white/55">
                            {a.unit}
                          </small>
                        )}
                      </span>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggleAddon(a.id)}
                        className={`h-9 shrink-0 rounded-full border px-4 text-xs font-bold transition ${
                          on
                            ? "border-[#C6A15B] bg-[#C6A15B] text-[#1A1511]"
                            : "border-white/30 bg-transparent text-white hover:border-[#C6A15B] hover:text-[#E3C27A]"
                        }`}
                      >
                        {on ? "Added ✓" : "Add"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Booking card: live price, stays in view while you read (first on phones) */}
          <aside
            id="book"
            className="order-first scroll-mt-28 self-start lg:order-none lg:sticky lg:top-28"
          >
            <div className={`${PANEL} flex flex-col gap-5 shadow-[0_30px_70px_rgba(0,0,0,0.4)]`}>
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E4D2A8]">
                  Nightly rate
                </span>
                <div>
                  <span className={`${SERIF} text-4xl text-[#E3C27A]`}>{money(stay.price)}</span>{" "}
                  <span className="text-sm text-white/65">/ night</span>
                </div>
              </div>

              {/* Dates and guests */}
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className={LABEL}>Check-in</span>
                  <input
                    type="date"
                    value={checkIn}
                    min={today}
                    onChange={(e) => onCheckIn(e.target.value)}
                    className={FIELD}
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className={LABEL}>Check-out</span>
                  <input
                    type="date"
                    value={checkOut}
                    min={checkIn || today}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className={FIELD}
                  />
                </label>
                <label className="col-span-2 flex flex-col gap-1.5">
                  <span className={LABEL}>Guests</span>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className={FIELD}
                  >
                    {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n} className="bg-white text-slate-900">
                        {plural(n, "guest", "guests")}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* What they are booking */}
              <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                <span className={LABEL}>What you are booking</span>
                <div className="flex flex-col gap-0.5">
                  <b className="text-sm font-semibold text-white">{stay.name}</b>
                  <span className="text-xs text-white/60">{stay.location}</span>
                  {nights > 0 && (
                    <span className="text-xs text-white/60">
                      {fmtDate(checkIn)} to {fmtDate(checkOut)} · {plural(nights, "night", "nights")} ·{" "}
                      {plural(guests, "guest", "guests")}
                    </span>
                  )}
                </div>

                <div className="h-px bg-white/10" />

                {nights > 0 ? (
                  <Row
                    label={`${money(stay.price)} × ${plural(nights, "night", "nights")}`}
                    value={money(stayCost)}
                  />
                ) : (
                  <p className="m-0 text-sm text-white/65">
                    {checkIn && checkOut
                      ? "Check-out must be after check-in."
                      : "Pick your check-in and check-out dates to see your total."}
                  </p>
                )}

                {addonLines.map((l) => (
                  <Row
                    key={l.a.id}
                    label={`${l.a.name}${l.scales && l.qty > 1 ? ` × ${l.qty}` : ""}`}
                    value={money(l.cost)}
                  />
                ))}

                {addonLines.length === 0 && (
                  <a href="#concierge" className="text-xs text-[#E3C27A] hover:underline">
                    + Add airport pickup, a private chef or security
                  </a>
                )}
              </div>

              {/* The number that matters */}
              {nights > 0 && (
                <div className="flex flex-col gap-1.5 rounded-2xl border border-[#C6A15B]/60 bg-[#C6A15B]/10 p-4">
                  <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E4D2A8]">
                    Estimated total
                  </span>
                  <span className={`${SERIF} text-5xl leading-none tabular-nums text-[#E3C27A]`}>
                    {money(total)}
                  </span>
                  <span className="text-xs text-white/65">
                    {plural(nights, "night", "nights")}
                    {addonLines.length > 0 &&
                      ` + ${plural(addonLines.length, "concierge service", "concierge services")}`}
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => setBooking(true)}
                  className="h-12 w-full rounded-xl border-0 bg-[#C6A15B] text-sm font-bold text-[#1A1511] transition hover:bg-[#d4b06a]"
                >
                  Book now →
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-white/30 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Send this to us on WhatsApp
                </a>
                <p className="m-0 text-center text-xs text-white/50">
                  Estimate only. Havenlay confirms availability with your host.
                </p>
              </div>

              <ul className="m-0 flex list-none flex-col gap-2 border-t border-white/15 p-0 pt-4 text-xs text-white/75">
                {["Verified vendor", "Concierge add-ons available", "No app required to book"].map(
                  (t) => (
                    <li key={t} className="flex items-center gap-2.5">
                      <Icon className="h-3.5 w-3.5 text-[#C6A15B]">
                        <path d="m5 12 4 4L19 6" />
                      </Icon>
                      {t}
                    </li>
                  )
                )}
              </ul>
            </div>
          </aside>
        </div>

        {/* More stays */}
        {more.length > 0 && (
          <div className="mt-16 flex flex-col gap-6">
            <h2 className={`${SERIF} text-3xl`}>More stays you may like</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((s) => (
                <Link
                  key={s.id}
                  href={`/stays/${s.slug}`}
                  className="group overflow-hidden rounded-3xl border border-white/15 bg-[#1A1511]/70 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-[#C6A15B]/70"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={s.image}
                      alt={`${s.name}, ${s.location}`}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-5">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <h3 className={`${SERIF} truncate text-xl`}>{s.name}</h3>
                      <span className="truncate text-xs text-white/60">{s.location}</span>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-[#E3C27A]">
                      {money(s.price)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Mobile booking bar */}
      {!booking && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-white/15 bg-[#1A1511]/90 px-5 py-3 backdrop-blur-xl lg:hidden">
          <div className="flex flex-col leading-tight">
            {nights > 0 ? (
              <>
                <span className={`${SERIF} text-2xl tabular-nums text-[#E3C27A]`}>{money(total)}</span>
                <span className="text-[11px] text-white/65">
                  total · {plural(nights, "night", "nights")}
                </span>
              </>
            ) : (
              <>
                <span className={`${SERIF} text-2xl tabular-nums text-[#E3C27A]`}>
                  {money(stay.price)}
                </span>
                <span className="text-[11px] text-white/65">per night</span>
              </>
            )}
          </div>
          {nights > 0 ? (
            <button
              type="button"
              onClick={() => setBooking(true)}
              className="h-11 rounded-xl border-0 bg-[#C6A15B] px-6 text-sm font-bold text-[#1A1511]"
            >
              Book now
            </button>
          ) : (
            <a
              href="#book"
              className="inline-flex h-11 items-center rounded-xl bg-[#C6A15B] px-6 text-sm font-bold text-[#1A1511]"
            >
              Pick dates
            </a>
          )}
        </div>
      )}

      {galleryOpen && <GalleryModal media={media} name={stay.name} onClose={closeGallery} />}

      {booking && <BookingModal
        stay={stay}
        initial={{ checkIn, checkOut, addons: picked }}
        onClose={() => setBooking(false)}
      />}
    </main>
  );
}