"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import IdentityVerification from "../components/identityVerification";

const SERIF = "font-['Playfair_Display',serif]";
const PANEL = "rounded-3xl border border-white/20 bg-[#0B1F3A]/45 backdrop-blur-xl";
const INPUT =
  "w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/50 focus:border-[#C6A15B] disabled:cursor-not-allowed disabled:opacity-60";
const BTN_GOLD =
  "inline-flex h-12 items-center justify-center rounded-xl bg-[#C6A15B] px-7 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#d4b06a] disabled:cursor-not-allowed disabled:opacity-40";
const BTN_GHOST =
  "inline-flex h-12 items-center justify-center rounded-xl border border-white/30 bg-transparent px-6 text-sm font-semibold text-white transition hover:border-[#C6A15B] hover:text-[#E3C27A] disabled:opacity-40";

const PORTAL_URL = "https://vendor.shafayproperties.com";

const STATUS = {
  not_started: "Not started",
  pending: "Processing",
  in_progress: "In progress",
  verified: "Verified",
  failed: "Not verified",
  needs_review: "Under review",
};

function Field({ label, hint, children }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-xs font-semibold text-white/80">{label}</span>
      {children}
      {hint && <span className="text-xs text-white/50">{hint}</span>}
    </label>
  );
}

function Badge({ status }) {
  const styles = {
    verified: "border-emerald-400 text-emerald-300",
    failed: "border-red-400 text-red-300",
    needs_review: "border-[#E3C27A] text-[#E3C27A]",
    pending: "border-[#E3C27A] text-[#E3C27A]",
    in_progress: "border-blue-400 text-blue-300",
    not_started: "border-white/25 text-white/60",
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
        styles[status] || styles.not_started
      }`}
    >
      {STATUS[status] || STATUS.not_started}
    </span>
  );
}

function StepHeading({ eyebrow, title, emphasis, description }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="h-px w-10 bg-[#C6A15B]" />
        <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E4D2A8]">
          {eyebrow}
        </span>
      </div>
      <h2 className={`${SERIF} text-3xl leading-tight sm:text-4xl`}>
        {title}{" "}
        <em className="italic text-[#E3C27A]">{emphasis}</em>
      </h2>
      {description && (
        <p className="m-0 max-w-xl text-sm leading-relaxed text-white/70">
          {description}
        </p>
      )}
    </div>
  );
}

export default function HostsPage() {
  const [hostId, setHostId] = useState(null);
  const [vendorCode, setVendorCode] = useState("");
  const [step, setStep] = useState(0);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
    emailCode: "",
    emailVerified: false,
    idNumber: "",
    consent: false,
  });

  const [idStatus, setIdStatus] = useState("not_started");
  const [idError, setIdError] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [emailError, setEmailError] = useState("");
  const [resendCountdown, setResendCountdown] = useState(0);
  const [resumeInput, setResumeInput] = useState("");
  const [resumePassword, setResumePassword] = useState("");
  const [resumeError, setResumeError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (resendCountdown <= 0) return;

    const timer = setTimeout(
      () => setResendCountdown((value) => value - 1),
      1000
    );

    return () => clearTimeout(timer);
  }, [resendCountdown]);

  const update = (key) => (event) => {
    const value =
      event.target.type === "checkbox"
        ? event.target.checked
        : event.target.value;

    setForm((current) => ({ ...current, [key]: value }));
  };

  function applyHostRecord(host) {
    setHostId(host.id);
    setVendorCode(host.vendorCode || "");
    setForm((current) => ({
      ...current,
      fullName: host.fullName || "",
      phone: host.phone || "",
      email: host.email || "",
      emailVerified: Boolean(host.emailVerified),
      idNumber: "",
    }));

    setIdStatus(host.identityStatus || "not_started");
    setStep(host.emailVerified ? 1 : 0);
  }

  async function saveProgress(updates) {
    if (!hostId) return;

    const response = await fetch("/api/hosts/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ updates }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Could not save your progress.");
    }
  }

  async function sendEmailCode(targetEmail) {
    setEmailError("");
    setEmailMessage("");

    const email = targetEmail || form.email;

    if (!email) {
      setEmailError("Enter your email address first.");
      return;
    }

    setBusy(true);

    try {
      const response = await fetch("/api/sendVerificationEmail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Could not send the verification code.");
      }

      if (data.alreadyVerified) {
        setForm((current) => ({ ...current, emailVerified: true }));
        setEmailMessage("Your email is already verified.");
        setStep(1);
      } else {
        setEmailMessage("Verification code sent. Check your inbox.");
        setResendCountdown(60);
      }
    } catch (error) {
      setEmailError(error.message || "Could not send the verification code.");
    } finally {
      setBusy(false);
    }
  }

  async function createAccount() {
    setEmailError("");

    if (
      form.fullName.trim().length < 3 ||
      !/^\S+@\S+\.\S+$/.test(form.email) ||
      form.phone.replace(/\D/g, "").length < 10 ||
      form.password.length < 8
    ) {
      setEmailError(
        "Enter your full name, a valid phone number and email, and a password of at least 8 characters."
      );
      return;
    }

    setBusy(true);

    try {
      const response = await fetch("/api/hosts/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          password: form.password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Could not create your account.");
      }

      applyHostRecord(data.host);

      if (data.host.emailVerified) {
        setEmailMessage("Your email is already verified.");
      } else {
        await sendEmailCode(data.host.email);
      }
    } catch (error) {
      setEmailError(error.message || "Could not create your account.");
    } finally {
      setBusy(false);
    }
  }

  async function resumeAccount() {
    setResumeError("");

    if (!resumeInput.trim() || !resumePassword) {
      setResumeError("Enter your vendor ID or email, and your password.");
      return;
    }

    setBusy(true);

    try {
      const response = await fetch("/api/hosts/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: resumeInput.trim(),
          password: resumePassword,
          purpose: "onboarding",
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Could not resume your account.");
      }

      applyHostRecord(data.host);
    } catch (error) {
      setResumeError(error.message || "Could not resume your account.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyEmailCode() {
    setEmailError("");

    if (!/^\d{6}$/.test(form.emailCode)) {
      setEmailError("Enter the six-digit code sent to your email.");
      return;
    }

    setBusy(true);

    try {
      const response = await fetch("/api/verifyEmailCode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          code: form.emailCode,
          hostId,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "The verification code is not valid.");
      }

      setForm((current) => ({
        ...current,
        emailVerified: true,
        emailCode: "",
      }));

      setEmailMessage("Your email has been successfully verified.");
      await saveProgress({ step: 1 });
      setStep(1);
    } catch (error) {
      setEmailError(error.message || "Could not verify your email.");
    } finally {
      setBusy(false);
    }
  }

  const emailVerified = form.emailVerified;
  const identityVerified = idStatus === "verified";
  const needsReview = idStatus === "needs_review";

  return (
    <main className="relative isolate min-h-screen text-white">
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-20 bg-[url('/vill.png')] bg-cover bg-center"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,20,35,0.82)_0%,rgba(8,20,35,0.76)_45%,rgba(8,20,35,0.96)_100%)]"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-[radial-gradient(60%_45%_at_15%_0%,rgba(31,79,209,0.30),transparent)]"
      />

      <div className="flex flex-col gap-10 px-[clamp(1rem,4vw,4rem)] pb-24 pt-36">
        <header className="flex max-w-3xl flex-col gap-5">
          <nav aria-label="Breadcrumb" className="text-sm text-white/70">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span className="px-2">/</span>
            <span className="text-white">Become a host</span>
          </nav>

          <h1
            className={`${SERIF} text-5xl leading-[1.02] tracking-tight [text-shadow:0_4px_40px_rgba(0,0,0,0.55)] sm:text-6xl lg:text-7xl`}
          >
            Host with{" "}
            <em className="italic text-[#E3C27A]">confidence.</em>
          </h1>

          <p className="m-0 max-w-xl text-base leading-relaxed text-white/80">
            Create your Havenlay host account and complete identity
            verification. Once approved, you can access your vendor portal
            and submit your property for review.
          </p>

          {vendorCode && (
            <div className="inline-flex w-fit flex-wrap items-center gap-3 rounded-xl border border-[#C6A15B]/40 bg-[#C6A15B]/10 px-4 py-3 text-xs text-[#E3C27A]">
              <span>
                Your vendor ID: <b>{vendorCode}</b>. Keep it safe.
              </span>
            </div>
          )}
        </header>

        {!hostId ? (
          <section className={`${PANEL} flex max-w-2xl flex-col gap-7 p-6 sm:p-10`}>
            <StepHeading
              eyebrow="Host registration"
              title="Create your account or"
              emphasis="resume anytime."
              description="Register your details to receive a unique vendor ID. If you have already started, use your existing vendor ID or email and password to continue."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Full name">
                  <input
                    className={INPUT}
                    value={form.fullName}
                    onChange={update("fullName")}
                    placeholder="Enter your name as shown on your ID"
                    autoComplete="name"
                  />
                </Field>
              </div>

              <Field label="Phone number">
                <input
                  className={INPUT}
                  value={form.phone}
                  onChange={update("phone")}
                  placeholder="+234 800 000 0000"
                  autoComplete="tel"
                />
              </Field>

              <Field label="Email address">
                <input
                  className={INPUT}
                  type="email"
                  value={form.email}
                  onChange={update("email")}
                  placeholder="you@email.com"
                  autoComplete="email"
                />
              </Field>

              <div className="sm:col-span-2">
                <Field
                  label="Create password"
                  hint="Use at least 8 characters. You will need it to access your vendor account."
                >
                  <input
                    className={INPUT}
                    type="password"
                    value={form.password}
                    onChange={update("password")}
                    placeholder="Create a password"
                    autoComplete="new-password"
                  />
                </Field>
              </div>
            </div>

            {emailError && (
              <p className="m-0 text-sm font-semibold text-red-300">
                {emailError}
              </p>
            )}

            <button
              type="button"
              onClick={createAccount}
              disabled={busy}
              className={`${BTN_GOLD} self-start`}
            >
              {busy ? "Please wait..." : "Create host account"}
            </button>

            <div className="flex flex-col gap-4 border-t border-white/10 pt-6">
              <div>
                <b className="text-sm font-semibold">
                  Already registered?
                </b>
                <p className="mt-1 text-xs leading-relaxed text-white/60">
                  Resume your registration using your vendor ID or registered
                  email address.
                </p>
              </div>

              <Field label="Vendor ID or email address">
                <input
                  className={INPUT}
                  value={resumeInput}
                  onChange={(event) => setResumeInput(event.target.value)}
                  placeholder="SHF-XXXXXX or your email"
                />
              </Field>

              <Field label="Password">
                <input
                  className={INPUT}
                  type="password"
                  value={resumePassword}
                  onChange={(event) => setResumePassword(event.target.value)}
                  placeholder="Your password"
                  autoComplete="current-password"
                />
              </Field>

              {resumeError && (
                <p className="m-0 text-sm font-semibold text-red-300">
                  {resumeError}
                </p>
              )}

              <button
                type="button"
                onClick={resumeAccount}
                disabled={busy}
                className={`${BTN_GHOST} self-start`}
              >
                {busy ? "Please wait..." : "Resume registration"}
              </button>
            </div>
          </section>
        ) : (
          <div className="grid max-w-5xl gap-8 lg:grid-cols-[280px_1fr] lg:items-start">
            <aside className={`${PANEL} flex flex-col gap-5 p-6`}>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E3C27A]">
                  Your progress
                </span>
                <h2 className={`${SERIF} mt-2 text-2xl`}>
                  Host onboarding
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full border border-[#C6A15B] text-sm font-bold text-[#E3C27A]">
                  1
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <b className="text-sm">Account and email</b>
                  <span className="text-xs text-white/50">
                    Confirm your email address
                  </span>
                </div>
                {emailVerified && (
                  <span className="text-emerald-300">✓</span>
                )}
              </div>

              <div className="h-px bg-white/10" />

              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full border border-[#C6A15B] text-sm font-bold text-[#E3C27A]">
                  2
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <b className="text-sm">Identity verification</b>
                  <span className="text-xs text-white/50">
                    BVN and live face check
                  </span>
                </div>
                {identityVerified && (
                  <span className="text-emerald-300">✓</span>
                )}
              </div>

              <div className="mt-2 rounded-xl border border-white/10 bg-white/5 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                  Your vendor ID
                </span>
                <p className="mb-0 mt-2 break-all text-sm font-bold text-[#E3C27A]">
                  {vendorCode || "Not available"}
                </p>
              </div>
            </aside>

            <section className={`${PANEL} flex flex-col gap-8 p-6 sm:p-10`}>
              {step === 0 && (
                <>
                  <StepHeading
                    eyebrow="Step 1 of 2"
                    title="Confirm your"
                    emphasis="email address."
                    description="We use your email to communicate important account and property updates. Confirm it before proceeding to identity verification."
                  />

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Full name">
                      <input
                        className={INPUT}
                        value={form.fullName}
                        disabled
                      />
                    </Field>

                    <Field label="Phone number">
                      <input
                        className={INPUT}
                        value={form.phone}
                        disabled
                      />
                    </Field>

                    <div className="sm:col-span-2">
                      <Field label="Registered email address">
                        <input
                          className={INPUT}
                          value={form.email}
                          disabled
                        />
                      </Field>
                    </div>
                  </div>

                  {emailVerified ? (
                    <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4">
                      <p className="m-0 text-sm font-semibold text-emerald-300">
                        Your email address has been verified.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-5 rounded-2xl border border-white/15 bg-white/5 p-5">
                      <p className="m-0 text-sm leading-relaxed text-white/70">
                        Request a six-digit verification code and enter it
                        below.
                      </p>

                      <button
                        type="button"
                        onClick={() => sendEmailCode()}
                        disabled={busy || resendCountdown > 0}
                        className={`${BTN_GOLD} self-start`}
                      >
                        {resendCountdown > 0
                          ? `Resend in ${resendCountdown}s`
                          : "Send verification code"}
                      </button>

                      {emailMessage && (
                        <p className="m-0 text-sm text-[#E3C27A]">
                          {emailMessage}
                        </p>
                      )}

                      <Field label="Six-digit verification code">
                        <input
                          className={INPUT}
                          value={form.emailCode}
                          onChange={update("emailCode")}
                          placeholder="000000"
                          inputMode="numeric"
                          maxLength={6}
                        />
                      </Field>

                      <button
                        type="button"
                        onClick={verifyEmailCode}
                        disabled={busy || form.emailCode.length !== 6}
                        className={`${BTN_GOLD} self-start`}
                      >
                        Verify email
                      </button>
                    </div>
                  )}

                  {emailError && (
                    <p className="m-0 text-sm font-semibold text-red-300">
                      {emailError}
                    </p>
                  )}

                  {emailMessage && emailVerified && (
                    <p className="m-0 text-sm text-emerald-300">
                      {emailMessage}
                    </p>
                  )}

                  {emailVerified && (
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className={`${BTN_GOLD} self-start`}
                    >
                      Continue to identity verification
                    </button>
                  )}
                </>
              )}

              {step === 1 && (
                <>
                  <StepHeading
                    eyebrow="Step 2 of 2"
                    title="Verify your"
                    emphasis="identity."
                    description="Havenlay requires identity verification to confirm that every host is a real person. The process checks your BVN details and performs a live face verification."
                  />

                  <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-sm font-semibold">
                        Email confirmation
                      </span>
                      <Badge status={emailVerified ? "verified" : "not_started"} />
                    </div>
                    <p className="mb-0 mt-2 text-xs text-white/60">
                      {form.email}
                    </p>
                  </div>

                  {identityVerified ? (
                    <div className="flex flex-col gap-5 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-6">
                      <Badge status="verified" />
                      <h3 className={`${SERIF} text-2xl text-emerald-200`}>
                        Identity verification successful.
                      </h3>
                      <p className="m-0 text-sm leading-relaxed text-white/75">
                        Your identity has been verified. You can now access
                        your Havenlay vendor portal and submit your property
                        for the separate property review process.
                      </p>
                      <a href={PORTAL_URL} className={`${BTN_GOLD} self-start`}>
                        Access vendor portal
                      </a>
                    </div>
                  ) : needsReview ? (
                    <div className="flex flex-col gap-4 rounded-2xl border border-[#E3C27A]/40 bg-[#E3C27A]/10 p-6">
                      <Badge status="needs_review" />
                      <h3 className={`${SERIF} text-2xl text-[#E3C27A]`}>
                        Your verification needs review.
                      </h3>
                      <p className="m-0 text-sm leading-relaxed text-white/75">
                        Your verification result has been referred for
                        additional review by the Havenlay team. Vendor portal
                        access will remain unavailable until the review is
                        resolved.
                      </p>
                    </div>
                  ) : (
                    <>
                      <Field
                        label="BVN"
                        hint="Enter your 11-digit Bank Verification Number."
                      >
                        <input
                          className={INPUT}
                          value={form.idNumber}
                          onChange={(event) =>
                            setForm((current) => ({
                              ...current,
                              idNumber: event.target.value.replace(/\D/g, "").slice(0, 11),
                            }))
                          }
                          placeholder="Enter 11-digit BVN"
                          inputMode="numeric"
                          maxLength={11}
                        />
                      </Field>

                      <label className="flex items-start gap-3 text-sm leading-relaxed text-white/75">
                        <input
                          type="checkbox"
                          checked={form.consent}
                          onChange={update("consent")}
                          className="mt-1 h-4 w-4 shrink-0 accent-[#C6A15B]"
                        />
                        <span>
                          I consent to Havenlay, operated by Shafay Properties
                          Ltd, and its verification partner checking my
                          identity details and live face against official
                          records, as explained in the{" "}
                          <Link
                            href="/privacy"
                            target="_blank"
                            className="text-[#E3C27A] underline"
                          >
                            Privacy Policy
                          </Link>
                          .
                        </span>
                      </label>

                      <div className="flex flex-col gap-5 rounded-2xl border border-white/15 bg-white/5 p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <b className="text-base font-semibold">
                            Identity and live face check
                          </b>
                          <Badge status={idStatus} />
                        </div>

                        <p className="m-0 text-sm leading-relaxed text-white/70">
                          Follow the verification instructions and complete
                          the live face check. A still photograph is not a
                          substitute for the live check.
                        </p>

                        {idStatus === "failed" && (
                          <p className="m-0 text-sm text-red-300">
                            {idError || "Verification was unsuccessful. You may try again."}
                          </p>
                        )}

                        <IdentityVerification
                          bvn={form.idNumber}
                          disabled={
                            !emailVerified ||
                            !form.consent ||
                            form.idNumber.length !== 11
                          }
                          onComplete={(result) => {
                            setIdError(result.error || "");
                            setIdStatus(result.status);
                          }}
                        />
                      </div>
                    </>
                  )}

                  {!identityVerified && !needsReview && (
                    <button
                      type="button"
                      onClick={() => setStep(0)}
                      className={`${BTN_GHOST} self-start`}
                    >
                      Back to email confirmation
                    </button>
                  )}
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
