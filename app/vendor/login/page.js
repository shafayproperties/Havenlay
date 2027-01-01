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
        body: JSON.stringify({ identifier: identifier.trim(), password }),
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
    <main className="flex min-h-screen items-center justify-center bg-[#F6F4EF] px-5 py-12 text-[#18283A]">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-[#EAE6DE] bg-white shadow-xl lg:grid-cols-2">
        <section className="relative hidden min-h-[620px] overflow-hidden bg-[#0B1F3A] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-24 -top-20 h-80 w-80 rounded-full border border-white/10" />
          <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full border border-[#C6A15B]/20" />
          <div className="absolute bottom-16 right-12 h-52 w-52 rounded-full bg-[#C6A15B]/10 blur-3xl" />

          <div className="relative">
            <p className="text-2xl font-semibold tracking-wide">
              HAVENLAY<span className="text-[#C6A15B]">.</span>
            </p>
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/45">
              By Shafay Properties Ltd
            </p>
          </div>

          <div className="relative max-w-md">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#D9BB82]">
              HAVENLAY PARTNER PORTAL
            </p>
            <h1 className="mt-5 font-['Playfair_Display',serif] text-4xl font-semibold leading-tight">
              Your properties.
              <br />
              Your partnership.
              <br />
              Your space.
            </h1>
            <p className="mt-6 max-w-sm text-sm leading-7 text-white/60">
              Manage your property submissions, monitor review progress and
              keep your Havenlay partner account up to date.
            </p>
          </div>

          <p className="relative text-xs text-white/35">
            A considered approach to hospitality.
          </p>
        </section>

        <section className="flex items-center px-6 py-12 sm:px-12 lg:px-14">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-10 lg:hidden">
              <p className="text-2xl font-semibold tracking-wide text-[#0B1F3A]">
                HAVENLAY<span className="text-[#C6A15B]">.</span>
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#929AA4]">
                Partner Portal
              </p>
            </div>

            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A1844E]">
              WELCOME BACK
            </p>
            <h2 className="mt-3 font-['Playfair_Display',serif] text-3xl font-semibold text-[#0B1F3A] sm:text-4xl">
              Sign in to Havenlay
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#7B8490]">
              Access your vendor dashboard and manage your property listings.
            </p>

            <form onSubmit={handleSubmit} className="mt-9 space-y-5">
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#596575]">
                  Email address or Vendor ID
                </label>
                <input
                  type="text"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter your email or SHF vendor ID"
                  className="w-full rounded-xl border border-[#E5E0D7] bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-[#A5ACB5] focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/15"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#596575]">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-[#E5E0D7] bg-white px-4 py-3.5 pr-20 text-sm outline-none transition placeholder:text-[#A5ACB5] focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute inset-y-0 right-4 text-xs font-semibold text-[#A1844E]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center rounded-xl bg-[#0B1F3A] px-6 py-4 text-sm font-semibold text-white shadow-md transition hover:bg-[#17385A] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? "Signing you in..." : "Sign in to your account"}
              </button>
            </form>

            <div className="mt-8 border-t border-[#EEEAE3] pt-7">
              <p className="text-sm text-[#7B8490]">
                Not registered as a Havenlay partner yet?
              </p>
              <a
                href="https://shafayproperties.com/hosts"
                className="mt-3 inline-flex text-sm font-semibold text-[#A1844E] transition hover:text-[#0B1F3A]"
              >
                Begin vendor registration →
              </a>
            </div>

            <p className="mt-10 text-center text-[11px] text-[#A5ACB5]">
              © {new Date().getFullYear()} Havenlay by Shafay Properties Ltd.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
