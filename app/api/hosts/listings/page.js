"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const INPUT = "w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/50";
const PANEL = "rounded-3xl border border-white/20 bg-[#0B1F3A] p-6";
const GOLD = "self-start rounded-xl bg-[#C6A15B] px-6 py-3 text-sm font-bold text-[#0B1F3A] disabled:opacity-40";
const LABELS = {
  name: "Property name", type: "Type (e.g. Apartment)", area: "Area", address: "Full property address",
  bedrooms: "Bedrooms", bathrooms: "Bathrooms", guests: "Maximum guests", rate: "Nightly rate (₦)",
};

export default function ListingsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch("/api/hosts/listings", { cache: "no-store" });
    setData(res.ok ? await res.json() : null);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function login(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/hosts/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const out = await res.json();
    setMessage(res.ok ? "" : out.error);
    if (res.ok) load();
  }

  async function logout() {
    await fetch("/api/hosts/logout", { method: "POST" });
    setEditing(null);
    setData(null);
  }

  async function save(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    const res = await fetch("/api/hosts/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...Object.fromEntries(form),
        id: editing.id,
        photos: form.getAll("photos").map((f) => f.name).filter(Boolean),
      }),
    });
    const out = await res.json();
    setBusy(false);
    setMessage(res.ok ? "Submitted. Your listing is under review." : out.error);
    if (res.ok) {
      setEditing(null);
      load();
    }
  }

  return (
    <main className="min-h-screen bg-[#08141f] px-4 pb-24 pt-36 text-white">
      <div className="mx-auto flex max-w-3xl flex-col gap-5">
        <h1 className="font-['Playfair_Display',serif] text-4xl">{data ? "My listings" : "Vendor login"}</h1>
        {message && <p className="text-sm text-[#E3C27A]">{message}</p>}

        {data && <button onClick={logout} className="self-end text-sm underline">Log out</button>}

        {loading ? (
          <p>Loading…</p>
        ) : !data ? (
          <form onSubmit={login} className={`${PANEL} flex flex-col gap-3`}>
            <input name="identifier" required placeholder="Vendor ID (SHF-XXXXXX) or email" className={INPUT} />
            <input name="password" type="password" required placeholder="Password" className={INPUT} />
            <button className={GOLD}>Log in</button>
            <p className="text-sm text-white/70">New here? <Link href="/hosts" className="underline">Create a vendor account</Link></p>
          </form>
        ) : !data.host.onboarded ? (
          <p>Your account is ready. <Link href="/hosts" className="underline">Finish verification</Link> (log in with your password) before adding an apartment.</p>
        ) : (
          <>
            <p className="text-sm text-white/70">{data.host.fullName} · Vendor ID {data.host.vendorCode}</p>
            {!editing && <button className={GOLD} onClick={() => { setMessage(""); setEditing({}); }}>Add an apartment</button>}

            {editing && (
              <form key={editing.id || "new"} onSubmit={save} className={`${PANEL} flex flex-col gap-3`}>
                {Object.entries(LABELS).map(([k, label]) => (
                  <input key={k} name={k} required placeholder={label} defaultValue={editing.property?.[k]} className={INPUT} />
                ))}
                <textarea name="description" required minLength={40} rows={4} placeholder="Description" defaultValue={editing.property?.description} className={INPUT} />
                <label className="text-sm">Photos (at least 10)
                  <input name="photos" type="file" accept="image/*" multiple required className="mt-2 block" />
                </label>
                <label className="flex gap-3 text-sm">
                  <input name="ownership" type="checkbox" required />
                  I have the right to list this property and accept the concierge terms (airport pickup, private chef, security).
                </label>
                <div className="flex gap-4">
                  <button className={GOLD} disabled={busy}>{busy ? "Submitting…" : "Submit for review"}</button>
                  <button type="button" className="text-sm underline" onClick={() => setEditing(null)}>Cancel</button>
                </div>
              </form>
            )}

            {data.listings.map((l) => (
              <article key={l.id} className={`${PANEL} flex flex-col gap-2`}>
                <div className="flex justify-between gap-3">
                  <b>{l.property.name}</b>
                  <span className="text-xs font-bold uppercase text-[#E3C27A]">{l.reviewStatus}</span>
                </div>
                <p className="text-sm text-white/70">{l.property.area} · ₦{Number(l.property.rate).toLocaleString("en-NG")} / night</p>
                {l.reviewStatus === "rejected" && (
                  <>
                    <p className="text-sm text-red-300">{l.reviewNote}</p>
                    <button className={GOLD} onClick={() => setEditing(l)}>Fix and resubmit</button>
                  </>
                )}
              </article>
            ))}
          </>
        )}
      </div>
    </main>
  );
}
