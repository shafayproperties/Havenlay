"use client";

import { useState } from "react";

export default function VendorLoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const response = await fetch("/api/hosts/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Unable to sign in. Please try again.");
        return;
      }

      window.location.assign("/properties");
    } catch {
      setError("We could not connect to the portal. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh w-full overflow-hidden bg-[#F7F5F0] text-[#18283A]">
      {/* Desktop brand panel */}
      <section className="relative hidden min-h-dvh w-[48%] flex-col justify-between overflow-hidden bg-[#0B1F3A] px-12 py-12 text-white lg:flex xl:px-20 xl:py-14">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full border border-white/[0.07]" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-[360px] w-[360px] rounded-full border border-[#C6A15B]/20" />
        <div className="pointer-events-none absolute -bottom-48 -left-40 h-[560px] w-[560px] rounded-full border border-white/[0.07]" />
        <div className="pointer-events-none absolute bottom-20 right-10 h-72 w-72 rounded-full bg-[#C6A15B]/10 blur-[100px]" />

        <div className="relative z-10">
          <p className="text-[28px] font-semibold tracking-wide">
            HAVENLAY<span className="text-[#C6A15B]">.</span>
          </p>
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.32em] text-white/45">
            By Shafay Properties Ltd
          </p>
        </div>

        <div className="relative z-10 max-w-xl py-12">
          <div className="mb-7 flex items-center gap-3">
            <span className="h-px w-10 bg-[#C6A15B]" />
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#D9BB82]">
              Havenlay Partner Portal
            </p>
          </div>

          <h1 className="font-['Playfair_Display',serif] text-5xl font-medium leading-[1.16] tracking-tight xl:text-6xl">
            Your properties.
            <br />
            Your partnership.
            <br />
            <span className="italic text-[#D9BB82]">Your space.</span>
          </h1>

          <p className="mt-8 max-w-md text-[15px] leading-8 text-white/65">
            A dedicated space to manage your property submissions, follow
            review progress and keep your Havenlay partner account up to date.
          </p>

          <div className="mt-12 flex items-center gap-4 border-t border-white/10 pt-7">
            <div className="grid h-11 w-11 place-items-center rounded-full border border-[#C6A15B]/40 text-[#D9BB82]">
              <span className="text-lg">H</span>
            </div>
            <div>
              <p className="text-sm font-medium text-white/90">
                A better way to partner in hospitality
              </p>
              <p className="mt-1 text-xs text-white/40">
                Thoughtfully managed. Professionally presented.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6">
          <p className="text-[11px] tracking-wide text-white/40">
            A considered approach to hospitality.
          </p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/30">
            Lagos · Nigeria
          </p>
        </div>
      </section>

      {/* Login area */}
      <section className="relative flex min-h-dvh flex-1 flex-col justify-center px-5 py-9 sm:px-10 lg:px-12 xl:px-20 2xl:px-28">
        <div className="mx-auto flex w-full max-w-[520px] flex-1 flex-col justify-center py-6">
          {/* Mobile brand header */}
          <div className="mb-12 lg:hidden">
            <p className="text-[27px] font-semibold tracking-wide text-[#0B1F3A]">
              HAVENLAY<span className="text-[#C6A15B]">.</span>
            </p>
            <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.27em] text-[#929AA4]">
              By Shafay Properties Ltd
            </p>
          </div>

          <div className="mb-9">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-8 bg-[#C6A15B]" />
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#A1844E]">
                Partner access
              </p>
            </div>

            <h2 className="font-['Playfair_Display',serif] text-[36px] font-medium leading-tight tracking-tight text-[#0B1F3A] sm:text-[43px]">
              Welcome back.
            </h2>

            <p className="mt-4 max-w-md text-[14px] leading-7 text-[#788392] sm:text-[15px]">
              Sign in to your Havenlay partner account to manage your
              properties and stay updated on your submissions.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="vendor-identifier"
                className="mb-2.5 block text-[12px] font-semibold tracking-wide text-[#35465B]"
              >
                Email address or Vendor ID
              </label>

              <input
                id="vendor-identifier"
                type="text"
                autoComplete="username"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Email address or SHF vendor ID"
                className="h-[58px] w-full rounded-xl border border-[#E4E0D8] bg-white px-5 text-[14px] text-[#18283A] outline-none transition placeholder:text-[#A5ACB5] hover:border-[#C9C1B3] focus:border-[#C6A15B] focus:ring-4 focus:ring-[#C6A15B]/10"
              />
            </div>

            <div>
              <label
                htmlFor="vendor-password"
                className="mb-2.5 block text-[12px] font-semibold tracking-wide text-[#35465B]"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="vendor-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-[58px] w-full rounded-xl border border-[#E4E0D8] bg-white px-5 pr-20 text-[14px] text-[#18283A] outline-none transition placeholder:text-[#A5ACB5] hover:border-[#C9C1B3] focus:border-[#C6A15B] focus:ring-4 focus:ring-[#C6A15B]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute inset-y-0 right-5 text-[12px] font-bold text-[#A1844E] transition hover:text-[#0B1F3A]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-[13px] leading-6 text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="group flex h-[58px] w-full items-center justify-center gap-3 rounded-xl bg-[#0B1F3A] px-6 text-[13px] font-semibold tracking-wide text-white shadow-[0_8px_22px_rgba(11,31,58,0.15)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#17385A] hover:shadow-[0_12px_28px_rgba(11,31,58,0.2)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Signing you in..." : "Sign in to your account"}
              {!busy && (
                <span className="text-lg text-[#D9BB82] transition-transform group-hover:translate-x-1">
                  →
                </span>
              )}
            </button>
          </form>

          <div className="mt-10 border-t border-[#E8E4DC] pt-8">
            <p className="text-[13px] text-[#7B8490]">
              Not registered as a Havenlay partner yet?
            </p>

            <a
              href="https://shafayproperties.com/hosts"
              className="mt-3 inline-flex items-center gap-2 text-[13px] font-bold text-[#A1844E] transition hover:text-[#0B1F3A]"
            >
              Begin vendor registration
              <span className="text-base">→</span>
            </a>
          </div>
        </div>

        <footer className="mx-auto w-full max-w-[520px] border-t border-[#E8E4DC] pt-5">
          <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
            <p className="text-[10px] tracking-wide text-[#9AA1AA]">
              © {new Date().getFullYear()} Havenlay by Shafay Properties Ltd.
            </p>
            <p className="text-[10px] tracking-wide text-[#A1844E]">
              Partner Portal
            </p>
          </div>
        </footer>
      </section>
    </main>
  );
}
