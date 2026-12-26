"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import IdentityVerification from "../components/identityVerification";

const SERIF = "font-['Playfair_Display',serif]";
const PANEL = "rounded-3xl border border-white/20 bg-[#0B1F3A]/45 backdrop-blur-xl";
const INPUT =
  "w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/50 focus:border-[#C6A15B]";
const BTN_GOLD =
  "inline-flex h-12 items-center justify-center rounded-xl bg-[#C6A15B] px-7 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#d4b06a] disabled:cursor-not-allowed disabled:opacity-40";
const BTN_GHOST =
  "inline-flex h-12 items-center justify-center rounded-xl border border-white/30 bg-transparent px-6 text-sm font-semibold text-white transition hover:border-[#C6A15B] hover:text-[#E3C27A]";

const STEPS = [
  { id: "account", title: "Your details", sub: "Name, phone and email" },
  { id: "identity", title: "Verify your identity", sub: "BVN and live face check" },
  { id: "address", title: "Verify your address", sub: "Where you live" },
  { id: "property", title: "Your property", sub: "Details, photos and video" },
  { id: "review", title: "Review and submit", sub: "We check, then you go live" },
];

const MIN_PHOTOS = 10;

const STATUS = {
  not_started: { label: "Not started", cls: "border-white/25 text-white/60" },
  in_progress: { label: "In progress", cls: "border-[#1F4FD1] text-[#9DB6FF]" },
  pending: { label: "Being confirmed", cls: "border-[#E3C27A] text-[#E3C27A]" },
  needs_review: { label: "Under review", cls: "border-[#E3C27A] text-[#E3C27A]" },
  verified: { label: "Verified", cls: "border-emerald-400 text-emerald-300" },
  failed: { label: "Failed", cls: "border-red-400 text-red-300" },
};

const EMPTY = {
  fullName: "",
  phone: "",
  email: "",
  password: "",
  emailCode: "",
  emailVerified: false,
  idType: "bvn",
  idNumber: "",
  consent: false,
  addressLine: "",
  addressArea: "",
  addressCity: "Lagos",
  propName: "",
  propType: "Apartment",
  propArea: "",
  propAddress: "",
  bedrooms: "",
  bathrooms: "",
  guests: "",
  rate: "",
  description: "",
  ownership: false,
};

function Icon({ className = "h-5 w-5", children }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

function Field({ label, hint, children }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-xs font-semibold text-white/80">{label}</span>
      {children}
      {hint && <span className="text-xs text-white/50">{hint}</span>}
    </label>
  );
}

function Check({ checked, onChange, disabled, children }) {
  return (
    <label className={`flex items-start gap-3 text-sm text-white/80 ${disabled ? "cursor-default opacity-90" : "cursor-pointer"}`}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange?.(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[#C6A15B]" />
      <span className="leading-relaxed">{children}</span>
    </label>
  );
}

function Badge({ status }) {
  const s = STATUS[status] || STATUS.not_started;
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${s.cls}`}>
      {s.label}
    </span>
  );
}

function StepHeading({ eyebrow, title, em, text }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="h-px w-10 bg-[#C6A15B]" />
        <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E4D2A8]">{eyebrow}</span>
      </div>
      <h2 className={`${SERIF} text-3xl leading-tight sm:text-4xl`}>
        {title} <em className="italic text-[#E3C27A]">{em}</em>
      </h2>
      {text && <p className="m-0 max-w-xl text-sm leading-relaxed text-white/70">{text}</p>}
    </div>
  );
}

export default function HostsPage() {
  const [hostId, setHostId] = useState(null);
  const [vendorCode, setVendorCode] = useState("");
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [idStatus, setIdStatus] = useState("not_started");
  const [idError, setIdError] = useState("");
  const [addrStatus, setAddrStatus] = useState("not_started");
  const [photos, setPhotos] = useState([]);
  const [video, setVideo] = useState(null);
  const [done, setDone] = useState(false);
  const [emailMessage, setEmailMessage] = useState("");
  const [emailError, setEmailError] = useState("");
  const [resendCountdown, setResendCountdown] = useState(0);
  const [resumeInput, setResumeInput] = useState("");
  const [resumeError, setResumeError] = useState("");

  useEffect(() => {
    let timer;
    if (resendCountdown > 0) timer = setInterval(() => setResendCountdown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [resendCountdown]);

  const set = (k) => (e) =>
    setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const setVal = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const identityOk = idStatus === "verified";
  const addressOk = addrStatus === "pending" || addrStatus === "verified";
  const waiting = [idStatus, addrStatus].some((s) => s === "pending" || s === "needs_review");

  const propertyMissing = useMemo(() => {
    const list = [];
    if (!form.propName.trim()) list.push("Property name");
    if (!form.propArea.trim()) list.push("Area");
    if (!form.propAddress.trim()) list.push("Full property address");
    if (!form.bedrooms) list.push("Bedrooms");
    if (!form.bathrooms) list.push("Bathrooms");
    if (!form.guests) list.push("Maximum guests");
    if (!(Number(form.rate) > 0)) list.push("Nightly rate");
    if (form.description.trim().length < 40) list.push("Description (at least 40 characters)");
    if (photos.length < MIN_PHOTOS) list.push(`At least ${MIN_PHOTOS} photos (${photos.length} added)`);
    if (!form.ownership) list.push("Ownership confirmation");
    return list;
  }, [form, photos]);

  const valid = useMemo(() => {
    const emailOk = /^\S+@\S+\.\S+$/.test(form.email);
    const phoneOk = form.phone.replace(/\D/g, "").length >= 10;
    return {
      account: form.fullName.trim().length > 2 && emailOk && phoneOk && form.emailVerified,
      identity: identityOk && form.consent && form.idNumber?.length >= 11,
      address: addressOk,
      property: propertyMissing.length === 0,
      review: true,
    };
  }, [form, identityOk, addressOk, propertyMissing]);

  const current = STEPS[step];
  const canContinue = Boolean(valid[current.id]);

  function applyHostRecord(host) {
    setHostId(host.id);
    setVendorCode(host.vendorCode);
    setStep(typeof host.step === "number" ? host.step : 0);
    setForm((f) => ({
      ...f,
      fullName: host.fullName || "",
      phone: host.phone || "",
      email: host.email || "",
      emailVerified: Boolean(host.emailVerified),
      idType: host.idType || "bvn",
      idNumber: host.idNumber || "",
      addressLine: host.addressLine || "",
      addressArea: host.addressArea || "",
      addressCity: host.addressCity || "Lagos",
      propName: host.property?.name || "",
      propType: host.property?.type || "Apartment",
      propArea: host.property?.area || "",
      propAddress: host.property?.address || "",
      bedrooms: host.property?.bedrooms || "",
      bathrooms: host.property?.bathrooms || "",
      guests: host.property?.guests || "",
      rate: host.property?.rate || "",
      description: host.property?.description || "",
      ownership: Boolean(host.property?.ownership),
    }));
    setIdStatus(host.identityStatus || "not_started");
    setAddrStatus(host.addressStatus || "not_started");
    setPhotos(Array.isArray(host.property?.photos) ? host.property.photos : []);
    setVideo(host.property?.video ? { name: host.property.video } : null);
    setDone(Boolean(host.submitted));
  }

  async function saveHost(updates) {
    if (!hostId) return;
    await fetch("/api/hosts/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: hostId, updates }),
    });
  }

  async function createOrResumeAccount() {
    setEmailError("");
    if (!form.fullName || !form.email || !form.phone) {
      setEmailError("Enter your name, phone and email to continue.");
      return;
    }
    const res = await fetch("/api/hosts/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: form.fullName, phone: form.phone, email: form.email, password: form.password }),
    });
    const data = await res.json();
    if (!data.success) {
      setEmailError(data.error || "Could not save your details.");
      return;
    }
    applyHostRecord(data.host);
    if (data.host.emailVerified) {
      setEmailMessage("Your email is already verified.");
    } else {
      await sendEmailCode(data.host.email);
    }
  }

  async function resumeAccount() {
    setResumeError("");
    if (!resumeInput.trim()) {
      setResumeError("Enter your vendor ID or email.");
      return;
    }
    const res = await fetch("/api/hosts/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: resumeInput.trim() }),
    });
    const data = await res.json();
    if (!data.success) {
      setResumeError(data.error || "Account not found.");
      return;
    }
    applyHostRecord(data.host);
  }

  async function sendEmailCode(targetEmail) {
    setEmailError("");
    const emailToUse = targetEmail || form.email;
    if (!emailToUse) {
      setEmailError("Enter your email address first.");
      return;
    }
    setEmailMessage("Sending code…");
    try {
      const res = await fetch("/api/sendVerificationEmail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailToUse }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.alreadyVerified) {
          setForm((f) => ({ ...f, emailVerified: true }));
          setEmailMessage("Your email is already verified.");
        } else {
          setEmailMessage("Code sent. Check your inbox.");
          setResendCountdown(60);
        }
      } else {
        setEmailMessage("");
        setEmailError(data.error || "Could not send code.");
      }
    } catch {
      setEmailMessage("");
      setEmailError("Could not send code. Check your connection and try again.");
    }
  }

  async function verifyEmailCode() {
    setEmailError("");
    if (form.emailCode?.length !== 6) {
      setEmailError("Enter the 6 digit code from your email.");
      return;
    }
    try {
      const res = await fetch("/api/verifyEmailCode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, code: form.emailCode, hostId }),
      });
      const data = await res.json();
      if (data.success) {
        setForm((f) => ({ ...f, emailVerified: true }));
        setEmailMessage("");
        setEmailError("");
        await saveHost({ emailVerified: true, step: 1 });
        setStep(1);
      } else {
        setEmailError(data.error || "Invalid verification code.");
      }
    } catch {
      setEmailError("Could not verify the code. Check your connection and try again.");
    }
  }

  function startIdentity() {
    setIdError("");
    setIdStatus("in_progress");
    saveHost({ idType: form.idType, idNumber: form.idNumber, identityStatus: "in_progress" });
  }

  function startAddress() {
    if (!form.addressLine.trim()) return;
    setAddrStatus("pending");
    saveHost({
      addressLine: form.addressLine,
      addressArea: form.addressArea,
      addressCity: form.addressCity,
      addressStatus: "pending",
    });
  }

  async function submit() {
    await saveHost({
      step: STEPS.length - 1,
      submitted: true,
      identityStatus: idStatus,
      addressStatus: addrStatus,
      addressLine: form.addressLine,
      addressArea: form.addressArea,
      addressCity: form.addressCity,
      property: {
        name: form.propName,
        type: form.propType,
        area: form.propArea,
        address: form.propAddress,
        bedrooms: form.bedrooms,
        bathrooms: form.bathrooms,
        guests: form.guests,
        rate: form.rate,
        description: form.description,
        photos,
        video: video ? video.name : "",
        ownership: form.ownership,
        allowPickup: true,
        allowChef: true,
        allowSecurity: true,
      },
    });
    setDone(true);
  }

  const next = async () => {
    const nextStep = Math.min(step + 1, STEPS.length - 1);
    setStep(nextStep);
    await saveHost({ step: nextStep });
  };

  const back = () => setStep((s) => Math.max(s - 1, 0));
  const stepStatus = (id) => (id === "identity" ? idStatus : id === "address" ? addrStatus : null);

  return (
    <main className="relative isolate min-h-screen text-white">
      <div aria-hidden="true" className="fixed inset-0 -z-20 bg-[url('/vill.png')] bg-cover bg-center" />
      <div aria-hidden="true" className="fixed inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,20,35,0.78)_0%,rgba(8,20,35,0.68)_45%,rgba(8,20,35,0.94)_100%)]" />
      <div aria-hidden="true" className="fixed inset-0 -z-10 bg-[radial-gradient(60%_45%_at_15%_0%,rgba(31,79,209,0.38),transparent)]" />

      <div className="flex flex-col gap-10 px-[clamp(1rem,4vw,4rem)] pb-24 pt-36">
        <header className="flex max-w-3xl flex-col gap-5">
          <nav aria-label="Breadcrumb" className="text-sm text-white/70">
            <Link href="/" className="hover:text-white">Home</Link>
            <span className="px-2">/</span>
            <span className="text-white">Hosts</span>
          </nav>
          <h1 className={`${SERIF} text-5xl leading-[1.02] tracking-tight [text-shadow:0_4px_40px_rgba(0,0,0,0.55)] sm:text-6xl lg:text-7xl`}>
            Host with <em className="italic text-[#E3C27A]">confidence.</em>
          </h1>
          <p className="m-0 max-w-xl text-base leading-relaxed text-white/80">
            Register once, get verified, then list your property. Every Shafay host is identity checked, which is why guests trust the portfolio.
          </p>
          {vendorCode && (
            <div className="inline-flex w-fit items-center gap-3 rounded-xl border border-[#C6A15B]/40 bg-[#C6A15B]/10 px-4 py-2 text-xs text-[#E3C27A]">
              <span>Your vendor ID is <b>{vendorCode}</b>. Keep it safe to resume anytime.</span>
            </div>
          )}
        </header>

        {done ? (
          <section className={`${PANEL} flex flex-col items-start gap-5 p-8 sm:p-12`}>
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#1F4FD1] shadow-[0_10px_30px_rgba(31,79,209,0.5)]">
              <Icon className="h-6 w-6"><path d="m5 12 4 4L19 6" /></Icon>
            </span>
            <h2 className={`${SERIF} text-4xl`}>Application received.</h2>
            <p className="m-0 max-w-md text-sm leading-relaxed text-white/75">
              Your address and property are under review. We will reach out on WhatsApp within 48 hours, and your listing goes live once approved.
            </p>
            <Link href="/" className={BTN_GHOST}>Back to home</Link>
          </section>
        ) : !hostId ? (
          <section className={`${PANEL} flex flex-col gap-6 p-6 sm:p-10 max-w-2xl`}>
            <StepHeading
              eyebrow="Get started"
              title="Create your host account or"
              em="resume anytime."
              text="You receive a unique vendor ID immediately. If you leave, enter your vendor ID or email to pick up exactly where you stopped."
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Full name">
                  <input className={INPUT} value={form.fullName} onChange={set("fullName")} placeholder="As on your government ID" />
                </Field>
              </div>
              <Field label="Phone (WhatsApp preferred)">
                <input className={INPUT} value={form.phone} onChange={set("phone")} placeholder="+234 800 000 0000" />
              </Field>
              <Field label="Email">
                <input className={INPUT} type="email" value={form.email} onChange={set("email")} placeholder="you@email.com" />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Password" hint="You will use this to log back in and manage your listings.">
                  <input className={INPUT} type="password" value={form.password} onChange={set("password")} placeholder="Create a password" />
                </Field>
              </div>
            </div>
            {emailError && <p className="m-0 text-xs font-semibold text-red-400">{emailError}</p>}
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={createOrResumeAccount} className={BTN_GOLD}>Continue</button>
            </div>
            <div className="border-t border-white/10 pt-6 flex flex-col gap-3">
              <b className="text-sm font-semibold">Already started? Resume with vendor ID or email</b>
              <div className="flex gap-3">
                <input className={INPUT} value={resumeInput} onChange={(e) => setResumeInput(e.target.value)} placeholder="SHF-XXXXXX or your email" />
                <button type="button" onClick={resumeAccount} className={BTN_GHOST}>Resume</button>
              </div>
              {resumeError && <p className="m-0 text-xs font-semibold text-red-400">{resumeError}</p>}
            </div>
          </section>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[320px_1fr] lg:items-start">
            <aside className={`${PANEL} flex flex-col gap-2 p-5 lg:sticky lg:top-28`}>
              <ol className="m-0 flex list-none flex-col gap-1 p-0">
                {STEPS.map((s, i) => {
                  const st = stepStatus(s.id);
                  const reached = i <= step;
                  const complete = i < step;
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        disabled={!reached}
                        onClick={() => setStep(i)}
                        className={`flex w-full items-center gap-4 rounded-2xl px-3 py-3 text-left text-white transition ${
                          i === step ? "bg-white/10" : "bg-transparent hover:bg-white/5"
                        } disabled:cursor-default`}
                      >
                        <span className={`${SERIF} grid h-10 w-10 shrink-0 place-items-center rounded-full border text-base ${complete ? "border-[#C6A15B] bg-[#C6A15B] text-[#0B1F3A]" : i === step ? "border-[#C6A15B] text-[#E3C27A]" : "border-white/25 text-white/50"}`}>
                          {complete ? <Icon className="h-4 w-4"><path d="m5 12 4 4L19 6" /></Icon> : i + 1}
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <b className={`text-sm font-semibold ${reached ? "text-white" : "text-white/50"}`}>{s.title}</b>
                          <span className="text-xs text-white/50">{s.sub}</span>
                        </span>
                        {st && st !== "not_started" && <Badge status={st} />}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </aside>

            <section className={`${PANEL} flex flex-col gap-8 p-6 sm:p-10`}>
              {current.id === "account" && (
                <>
                  <StepHeading eyebrow="Step 1" title="Let's start with" em="you." text="Use the name on your NIN or BVN. We match it during verification." />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Field label="Full name">
                        <input className={INPUT} value={form.fullName} disabled />
                      </Field>
                    </div>
                    <Field label="Phone (WhatsApp preferred)">
                      <input className={INPUT} value={form.phone} disabled />
                    </Field>
                    <div className="flex flex-col gap-2">
                      <Field label="Email">
                        <input className={INPUT} type="email" value={form.email} disabled={form.emailVerified} />
                      </Field>
                      {!form.emailVerified ? (
                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => sendEmailCode()}
                            disabled={resendCountdown > 0}
                            className="inline-flex items-center justify-center rounded-lg border border-[#C6A15B]/50 bg-[#C6A15B]/15 px-3 py-1.5 text-xs font-bold text-[#E3C27A] hover:bg-[#C6A15B] hover:text-[#0B1F3A] disabled:opacity-40"
                          >
                            {resendCountdown > 0 ? `Resend in ${resendCountdown}s` : "Send code"}
                          </button>
                          {emailMessage && <span className="text-xs font-semibold text-[#E3C27A]">{emailMessage}</span>}
                        </div>
                      ) : (
                        <span className="text-xs font-bold text-emerald-400">Email verified</span>
                      )}
                    </div>
                    {!form.emailVerified && form.email && (
                      <div className="sm:col-span-2">
                        <Field label="Enter 6 digit code">
                          <div className="flex gap-3">
                            <input className={INPUT} placeholder="000000" maxLength={6} value={form.emailCode || ""} onChange={set("emailCode")} />
                            <button type="button" onClick={verifyEmailCode} className={BTN_GOLD}>Verify</button>
                          </div>
                        </Field>
                      </div>
                    )}
                    {emailError && <p className="m-0 text-xs font-semibold text-red-400 sm:col-span-2">{emailError}</p>}
                  </div>
                </>
              )}

              {current.id === "identity" && (
                <>
                  <StepHeading eyebrow="Step 2" title="Prove it's" em="really you." text="Confirm your BVN and take a live selfie. The system checks liveness and matches your face against the BVN record photo." />
                  <Field label="BVN Number" hint="BVN is required for live face match against the official record.">
                    <input className={INPUT} value={form.idNumber || ""} onChange={(e) => setForm((f) => ({ ...f, idType: "bvn", idNumber: e.target.value }))} placeholder="11 digit BVN" maxLength={11} disabled={idStatus === "verified"} />
                  </Field>
                  <Check checked={form.consent} onChange={setVal("consent")}>
                    I agree that Shafay Properties Ltd and its verification partner may check my identity details and live face against official records.
                  </Check>
                  <div className="mt-2 flex flex-col gap-5 rounded-2xl border border-white/15 bg-white/5 p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col gap-1">
                        <b className="text-base font-semibold">Identity and live face check</b>
                        <p className="m-0 text-sm text-white/70">
                          {idStatus === "verified" ? "Your identity is verified." : idStatus === "failed" ? idError || "Verification failed. Please try again." : idStatus === "in_progress" ? "Take a quick live selfie. Still photos are rejected." : "Start your verification right here."}
                        </p>
                      </div>
                      <Badge status={idStatus} />
                    </div>
                    {idStatus === "not_started" || idStatus === "failed" ? (
                      <button type="button" onClick={startIdentity} disabled={!form.consent || form.idNumber?.length < 11} className={`${BTN_GOLD} self-start`}>
                        {idStatus === "failed" ? "Try again" : "Start verification"}
                      </button>
                    ) : idStatus === "in_progress" ? (
                          <IdentityVerification
                            hostId={hostId}
                            fullName={form.fullName}
                            email={form.email}
                            onComplete={(data) => {
                              if (data.success) {
                                setIdError("");
                                setIdStatus("verified");
                                saveHost({ identityStatus: "verified", step: 2 });
                              } else {
                                setIdError(data.error || "Verification failed.");
                                setIdStatus("failed");
                                saveHost({ identityStatus: "failed" });
                              }
                            }}
                          />
                    ) : null}
                  </div>
                </>
              )}

              {current.id === "address" && (
                <>
                  <StepHeading eyebrow="Step 3" title="Where do you" em="live?" text="This is your own residential address, not the property you are listing." />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Field label="Street address">
                        <input className={INPUT} value={form.addressLine} onChange={set("addressLine")} placeholder="House number and street" disabled={addrStatus === "pending" || addrStatus === "verified"} />
                      </Field>
                    </div>
                    <Field label="Area">
                      <input className={INPUT} value={form.addressArea} onChange={set("addressArea")} placeholder="e.g. Bariga" disabled={addrStatus === "pending" || addrStatus === "verified"} />
                    </Field>
                    <Field label="City">
                      <input className={INPUT} value={form.addressCity} onChange={set("addressCity")} disabled={addrStatus === "pending" || addrStatus === "verified"} />
                    </Field>
                  </div>
                  <div className="flex flex-col gap-5 rounded-2xl border border-white/15 bg-white/5 p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col gap-1">
                        <b className="text-base font-semibold">Address review</b>
                        <p className="m-0 text-sm text-white/70">
                          {addrStatus === "pending" ? "Your address has been submitted for review. You can continue with your property details while we confirm it." : "Submit your residential address for review."}
                        </p>
                      </div>
                      <Badge status={addrStatus} />
                    </div>
                    {addrStatus === "not_started" || addrStatus === "failed" ? (
                      <button type="button" onClick={startAddress} disabled={!form.addressLine.trim()} className={`${BTN_GOLD} self-start`}>
                        Submit address
                      </button>
                    ) : null}
                  </div>
                </>
              )}

              {current.id === "property" && (
                <>
                  <StepHeading eyebrow="Step 4" title="Show us your" em="space." text="Good photos and an honest description get you booked faster." />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Property name">
                      <input className={INPUT} value={form.propName} onChange={set("propName")} placeholder="e.g. The Palm House" />
                    </Field>
                    <Field label="Type">
                      <select className={INPUT} value={form.propType} onChange={set("propType")}>
                        {["Apartment", "Duplex", "Villa", "Penthouse", "Studio"].map((t) => (
                          <option key={t} value={t} className="bg-white text-slate-900">{t}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Area">
                      <input className={INPUT} value={form.propArea} onChange={set("propArea")} placeholder="Lekki Phase 1" />
                    </Field>
                    <Field label="Nightly rate (₦)">
                      <input className={INPUT} value={form.rate} onChange={set("rate")} placeholder="185000" inputMode="numeric" />
                    </Field>
                    <div className="sm:col-span-2">
                      <Field label="Full property address" hint="Shared with guests only after booking.">
                        <input className={INPUT} value={form.propAddress} onChange={set("propAddress")} placeholder="House number, street, area" />
                      </Field>
                    </div>
                    <Field label="Bedrooms">
                      <input className={INPUT} value={form.bedrooms} onChange={set("bedrooms")} inputMode="numeric" placeholder="3" />
                    </Field>
                    <Field label="Bathrooms">
                      <input className={INPUT} value={form.bathrooms} onChange={set("bathrooms")} inputMode="numeric" placeholder="3" />
                    </Field>
                    <Field label="Maximum guests">
                      <input className={INPUT} value={form.guests} onChange={set("guests")} inputMode="numeric" placeholder="6" />
                    </Field>
                    <div className="sm:col-span-2">
                      <Field label="Description" hint={`${form.description.trim().length}/40 characters minimum`}>
                        <textarea className={INPUT} rows={4} value={form.description} onChange={set("description")} placeholder="What makes your space special?" />
                      </Field>
                    </div>
                  </div>

                  <div className="flex flex-col gap-5 rounded-2xl border border-white/15 bg-white/5 p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col gap-1">
                        <b className="text-base font-semibold">Photos and video</b>
                        <p className="m-0 text-sm text-white/70">At least {MIN_PHOTOS} photos covering every room, plus a short walkthrough video.</p>
                      </div>
                      <span className={`shrink-0 text-xs font-bold ${photos.length >= MIN_PHOTOS ? "text-emerald-300" : "text-[#E3C27A]"}`}>
                        {photos.length}/{MIN_PHOTOS}
                      </span>
                    </div>
                    <Field label="Photos">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => {
                          const selected = Array.from(e.target.files || []).map((f) => f.name);
                          setPhotos((prev) => [...prev, ...selected]);
                        }}
                        className="text-sm text-white/80 file:mr-4 file:rounded-lg file:border-0 file:bg-[#C6A15B] file:px-4 file:py-2 file:text-xs file:font-bold file:text-[#0B1F3A]"
                      />
                    </Field>
                    {photos.length > 0 && <div className="text-xs text-white/60">Added files: {photos.join(", ")}</div>}
                    <Field label="Walkthrough video (optional)" hint="30 to 90 seconds is plenty.">
                      <input
                        type="file"
                        accept="video/*"
                        onChange={(e) => setVideo(e.target.files?.[0] || null)}
                        className="text-sm text-white/80 file:mr-4 file:rounded-lg file:border-0 file:bg-[#C6A15B] file:px-4 file:py-2 file:text-xs file:font-bold file:text-[#0B1F3A]"
                      />
                    </Field>
                    {video && <p className="m-0 text-xs text-white/60">Selected video: {video.name}</p>}
                  </div>

                  <div className="flex flex-col gap-4 rounded-2xl border border-[#1F4FD1]/60 bg-[#1F4FD1]/15 p-6">
                    <b className="text-base font-semibold">Concierge services at your property</b>
                    <p className="m-0 text-sm text-white/75">
                      By listing on Shafay you agree that our concierge team may arrange airport pickup, private chef and executive security with your coordination. This is part of the host terms.
                    </p>
                    <Check checked disabled>Airport pickup</Check>
                    <Check checked disabled>Private chef</Check>
                    <Check checked disabled>Executive security</Check>
                  </div>

                  <Check checked={form.ownership} onChange={setVal("ownership")}>
                    I own this property or have the legal authority to list it for short stays.
                  </Check>

                  {propertyMissing.length > 0 && (
                    <div className="rounded-xl border border-[#E3C27A]/40 bg-[#E3C27A]/10 p-4 text-xs text-white/80">
                      <b className="block mb-1 text-[#E3C27A]">Still needed before you can continue:</b>
                      <ul className="list-disc pl-5 space-y-1">
                        {propertyMissing.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}

              {current.id === "review" && (
                <>
                  <StepHeading eyebrow="Step 5" title="Almost" em="there." text="Check everything below. After you submit, our team reviews your property before it goes live." />
                  <dl className="m-0 grid gap-px overflow-hidden rounded-2xl border border-white/15 bg-white/10 sm:grid-cols-2">
                    {[
                      ["Vendor ID", vendorCode],
                      ["Name", form.fullName],
                      ["Phone", form.phone],
                      ["Email", form.email],
                      ["Identity", STATUS[idStatus].label],
                      ["Address", STATUS[addrStatus].label],
                      ["Property", form.propName],
                      ["Area", form.propArea],
                      ["Rate", form.rate ? `₦${Number(form.rate).toLocaleString("en-NG")} / night` : ""],
                      ["Photos", `${photos.length} uploaded`],
                    ].map(([k, v]) => (
                      <div key={k} className="flex flex-col gap-1 bg-[#0B1F3A]/70 p-4">
                        <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E4D2A8]">{k}</dt>
                        <dd className="m-0 text-sm text-white/85">{v || "Not provided"}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              )}

              {waiting && current.id !== "identity" && current.id !== "address" && (
                <p className="m-0 rounded-xl border border-[#E3C27A]/50 bg-[#E3C27A]/10 p-4 text-sm text-white/80">
                  One of your checks is being confirmed. You can finish your property details now, and we will only approve your listing once all checks clear.
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6">
                {step > 0 ? (
                  <button type="button" onClick={back} className={BTN_GHOST}>Back</button>
                ) : (
                  <span />
                )}
                {current.id === "review" ? (
                  <button type="button" onClick={submit} className={BTN_GOLD}>Submit application</button>
                ) : (
                  <button type="button" onClick={next} disabled={!canContinue} className={BTN_GOLD}>
                    Continue
                  </button>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}