"use client";

import { useEffect, useState } from "react";

// Swap for your own photo in /public, e.g. "/vill.png"
const PHOTO = "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2000&q=85";
const HELP = "https://wa.me/2349045788664?text=" + encodeURIComponent("Hello Havenlay, I need help signing in to my partner account.");
const SERIF = "font-['Playfair_Display',serif]";
const INPUT =
  "h-14 w-full rounded-xl border border-[#E3DDD0] bg-[#FCFBF8] pl-12 pr-4 text-sm text-[#0B1F3A] outline-none transition placeholder:text-slate-400 focus:border-[#C6A15B] focus:bg-white focus:ring-4 focus:ring-[#C6A15B]/15";

const FEATURES = [
  ["M4 21V7l8-4 8 4v14M9 21v-6h6v6", "Your portfolio", "Add and manage your apartments in one place."],
  ["m9 12 2 2 4-4M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z", "Clear review status", "See what is pending, approved or needs changes."],
  ["M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3Z", "Verified partners", "Identity checks help protect hosts and guests."],
];

function Icon({ d, className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Crest() {
  return (
    <div className="flex items-center gap-4">
      <span className={`${SERIF} grid h-14 w-14 place-items-center rounded-full border border-[#C6A15B] bg-[#0B1F3A] text-2xl text-[#E3C27A] ring-4 ring-[#C6A15B]/15`}>
        H
      </span>
      <div>
        <p className={`${SERIF} text-2xl tracking-[0.18em] text-white`}>HAVENLAY</p>
        <p className="text-[10px] uppercase tracking-[0.34em] text-[#D9BB82]">By Shafay Properties Ltd</p>
      </div>
    </div>
  );
}

export default function VendorLoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("havenlayVendor");
      if (saved) {
        setIdentifier(saved);
        setRemember(true);
      }
    } catch {}
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/hosts/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(result.error || "Unable to sign in. Please try again.");
        setBusy(false);
        return;
      }
      try {
        if (remember) localStorage.setItem("havenlayVendor", identifier.trim());
        else localStorage.removeItem("havenlayVendor");
      } catch {}
      window.location.assign("/properties");
    } catch {
      setError("We could not connect to the portal. Please try again.");
      setBusy(false);
    }
  }

  return (
    <main className="relative isolate min-h-dvh w-full bg-[#071426] text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-cover bg-center" style={{ backgroundImage: `url("${PHOTO}")` }} />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#050F1F]/95 via-[#0B1F3A]/85 to-[#0B1F3A]/55" />

      <div className="mx-auto flex min-h-dvh max-w-[1400px] flex-col px-5 py-7 sm:px-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-6">
          <Crest />
          <a href="https://shafayproperties.com" className="rounded-full border border-white/25 px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-white/80 transition hover:border-[#C6A15B] hover:text-[#E3C27A]">
            Visit website
          </a>
        </header>

        <div className="grid flex-1 items-center gap-12 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
          <section className="order-2 lg:order-1">
            <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.32em] text-[#D9BB82]">
              <span className="h-px w-12 bg-[#C6A15B]" /> Partner Portal
            </p>
            <h1 className={`${SERIF} mt-6 text-4xl leading-[1.08] sm:text-6xl xl:text-7xl`}>
              Where fine properties
              <br />
              meet <em className="text-[#E3C27A]">discerning guests.</em>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/70">
              Your private space to present your properties, follow every review and grow your partnership with Havenlay.
            </p>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {FEATURES.map(([d, title, text]) => (
                <div key={title} className="rounded-2xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur-md transition hover:-translate-y-1 hover:border-[#C6A15B]/60">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#C6A15B]/15 text-[#E3C27A]">
                    <Icon d={d} />
                  </span>
                  <h2 className={`${SERIF} mt-4 text-lg`}>{title}</h2>
                  <p className="mt-2 text-xs leading-6 text-white/60">{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="order-1 mx-auto w-full max-w-[480px] lg:order-2">
            <div className="rounded-[28px] border border-[#C6A15B]/40 bg-white/10 p-2.5 shadow-[0_40px_100px_rgba(0,0,0,0.5)] backdrop-blur-xl">
              <div className="rounded-[20px] border-t-4 border-[#C6A15B] bg-white px-6 py-9 text-[#0B1F3A] sm:px-10">
                <p className="text-center text-[10px] font-bold uppercase tracking-[0.34em] text-[#A1844E]">Secure partner access</p>
                <h2 className={`${SERIF} mt-3 text-center text-4xl`}>Welcome back</h2>
                <div className="mx-auto mt-4 flex w-24 items-center gap-2">
                  <span className="h-px flex-1 bg-[#C6A15B]/50" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#C6A15B]" />
                  <span className="h-px flex-1 bg-[#C6A15B]/50" />
                </div>

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  <label className="block text-xs font-semibold text-[#35465B]">
                    Email address or Vendor ID
                    <span className="relative mt-2 block">
                      <Icon d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0" className="absolute left-4 top-[18px] h-5 w-5 text-[#A1844E]" />
                      <input type="text" autoComplete="username" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="name@email.com or SHF-XXXXXX" className={INPUT} />
                    </span>
                  </label>

                  <label className="block text-xs font-semibold text-[#35465B]">
                    Password
                    <span className="relative mt-2 block">
                      <Icon d="M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3" className="absolute left-4 top-[18px] h-5 w-5 text-[#A1844E]" />
                      <input
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
                        placeholder="Enter your password"
                        className={`${INPUT} pr-16`}
                      />
                      <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute inset-y-0 right-4 text-xs font-bold text-[#A1844E]">
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </span>
                  </label>
                  {capsLock && <p className="text-xs text-amber-700">Caps Lock is on.</p>}

                  <div className="flex items-center justify-between gap-3 text-xs">
                    <label className="flex cursor-pointer items-center gap-2 text-slate-600">
                      <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-[#C6A15B]" />
                      Remember my ID
                    </label>
                    <a href={HELP} target="_blank" rel="noreferrer" className="font-semibold text-[#A1844E] hover:text-[#0B1F3A]">
                      Trouble signing in?
                    </a>
                  </div>

                  {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-6 text-red-700">{error}</p>}

                  <button type="submit" disabled={busy} className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#0B1F3A] to-[#1A3B63] text-xs font-bold uppercase tracking-[0.2em] text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60">
                    {busy && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
                    {busy ? "Signing in" : "Enter portal"}
                  </button>
                </form>

                <div className="mt-8 rounded-xl bg-[#F6F2EA] p-5 text-center">
                  <p className="text-xs text-slate-600">New to Havenlay?</p>
                  <a href="https://shafayproperties.com/hosts" className={`${SERIF} mt-1 inline-block text-lg text-[#0B1F3A] underline decoration-[#C6A15B] underline-offset-4`}>
                    Become a property partner
                  </a>
                </div>
              </div>
            </div>
          </section>
        </div>

        <footer className="flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-5 text-[11px] text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} Havenlay by Shafay Properties Ltd. Lagos, Nigeria.</p>
          <a href="https://shafayproperties.com/privacy" className="hover:text-[#E3C27A]">Privacy Policy</a>
        </footer>
      </div>
    </main>
  );
}