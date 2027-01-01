
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const GOLD = "#C6A15B";

const INPUT =
  "w-full rounded-xl border border-[#E5E0D7] bg-white px-4 py-3.5 text-sm text-[#18283A] outline-none transition placeholder:text-[#9AA2AD] focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/15";

const LABELS = {
  name: "Property name",
  type: "Property type",
  area: "Area / Neighbourhood",
  address: "Full property address",
  bedrooms: "Number of bedrooms",
  bathrooms: "Number of bathrooms",
  guests: "Maximum guests",
  rate: "Nightly rate (â‚¦)",
};

function Status({ status }) {
  const value = String(status || "pending").toLowerCase();

  const styles = {
    approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    awaiting_super_admin: "bg-blue-50 text-blue-700 border-blue-200",
  };

  const labels = {
    approved: "Approved",
    rejected: "Changes required",
    pending: "Under review",
    awaiting_super_admin: "Final approval",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
        styles[value] || styles.pending
      }`}
    >
      <span className="mr-2 h-1.5 w-1.5 rounded-full bg-current" />
      {labels[value] || value.replaceAll("_", " ")}
    </span>
  );
}

function StatCard({ label, value, detail, icon, accent }) {
  return (
    <div className="rounded-2xl border border-[#EAE6DE] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#7D8793]">{label}</span>
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${accent}`}
        >
          {icon}
        </span>
      </div>
      <p className="mt-5 text-3xl font-semibold tracking-tight text-[#0B1F3A]">
        {value}
      </p>
      <p className="mt-1 text-xs text-[#929AA4]">{detail}</p>
    </div>
  );
}

export default function ListingsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      setLoading(true);
      const res = await fetch("/api/hosts/listings", {
        cache: "no-store",
      });

      if (!res.ok) {
        setData(null);
        return;
      }

      const result = await res.json();
      setData(result);
    } catch {
      setError("Unable to load your dashboard. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function save(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    const form = new FormData(e.currentTarget);
    const selectedPhotos = form
      .getAll("photos")
      .filter((file) => file instanceof File && file.name);

    if (selectedPhotos.length < 10) {
      setError("Please select at least 10 property photos.");
      return;
    }

    setBusy(true);

    try {
      const res = await fetch("/api/hosts/listings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...Object.fromEntries(form),
          id: editing?.id || undefined,
          photos: selectedPhotos.map((file) => file.name),
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        setError(result.error || "Something went wrong. Please try again.");
        return;
      }

      setEditing(null);
      setMessage("Your property has been submitted successfully for review.");
      await load();
    } catch {
      setError("Unable to submit your property. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const listings = data?.listings || [];

  const approved = listings.filter(
    (item) => item.reviewStatus === "approved"
  ).length;

  const pending = listings.filter(
    (item) =>
      item.reviewStatus === "pending" ||
      item.reviewStatus === "awaiting_super_admin"
  ).length;

  const rejected = listings.filter(
    (item) => item.reviewStatus === "rejected"
  ).length;

  function startNewListing() {
    setMessage("");
    setError("");
    setEditing({});
  }

  return (
    <main className="min-h-screen bg-[#F6F4EF] px-4 pb-20 pt-32 text-[#18283A] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* PAGE HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.24em] text-[#A1844E]">
              HAVENLAY PARTNER PORTAL
            </p>
            <h1 className="font-['Playfair_Display',serif] text-3xl font-semibold text-[#0B1F3A] sm:text-4xl">
              Vendor Dashboard
            </h1>
            <p className="mt-2 text-sm text-[#7B8490]">
              Manage your properties and keep track of your listings.
            </p>
          </div>

          <Link
            href="https://shafayproperties.com/hosts"
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#DED8CC] bg-white px-5 py-3 text-sm font-semibold text-[#0B1F3A] transition hover:border-[#C6A15B]"
          >
            Account & Verification
            <span>â†—</span>
          </Link>
        </div>

        {/* NOTIFICATIONS */}
        {message && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <span className="text-lg">âœ“</span>
            <p>{message}</p>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-3xl border border-[#EAE6DE] bg-white p-12 text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-[#E5E0D7] border-t-[#C6A15B]" />
            <p className="text-sm text-[#7B8490]">
              Preparing your vendor dashboard...
            </p>
          </div>
        ) : !data ? (
          <div className="rounded-3xl border border-[#EAE6DE] bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F6F4EF] text-2xl">
              â™™
            </div>
            <h2 className="font-['Playfair_Display',serif] text-2xl font-semibold text-[#0B1F3A]">
              Welcome to Havenlay
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#7B8490]">
              Please sign in to access your properties and manage your vendor
              account.
            </p>
            <Link
              href="https://shafayproperties.com/hosts"
              className="mt-7 inline-flex rounded-xl bg-[#0B1F3A] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#17385A]"
            >
              Sign in to your account
            </Link>
          </div>
        ) : !data.host.onboarded ? (
          <div className="rounded-3xl border border-[#EAE6DE] bg-white p-8 sm:p-12">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8F1E4] text-2xl">
              â—·
            </div>
            <h2 className="font-['Playfair_Display',serif] text-2xl font-semibold text-[#0B1F3A]">
              Complete your verification
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[#7B8490]">
              Your vendor account is not fully verified yet. Complete the
              required verification steps before submitting your properties
              to Havenlay.
            </p>
            <Link
              href="https://shafayproperties.com/hosts"
              className="mt-6 inline-flex rounded-xl bg-[#0B1F3A] px-6 py-3.5 text-sm font-semibold text-white"
            >
              Continue verification â†’
            </Link>
          </div>
        ) : (
          <>
            {/* WELCOME BANNER */}
            <section className="relative mb-7 overflow-hidden rounded-3xl bg-[#0B1F3A] p-7 text-white shadow-lg sm:p-10">
              <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full border border-white/10" />
              <div className="pointer-events-none absolute -right-4 -top-16 h-52 w-52 rounded-full border border-[#C6A15B]/20" />
              <div className="pointer-events-none absolute bottom-[-90px] right-40 h-52 w-52 rounded-full bg-[#C6A15B]/10 blur-3xl" />

              <div className="relative z-10 flex flex-col justify-between gap-8 md:flex-row md:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D9BB82]">
                    YOUR HAVENLAY SPACE
                  </p>
                  <h2 className="mt-3 font-['Playfair_Display',serif] text-3xl font-semibold sm:text-4xl">
                    Welcome back, {data.host.fullName?.split(" ")[0]}.
                  </h2>
                  <p className="mt-3 max-w-lg text-sm leading-6 text-white/65">
                    Your properties deserve the right audience. Manage your
                    listings and follow their approval progress here.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur-sm md:min-w-56">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">
                    YOUR VENDOR ID
                  </p>
                  <p className="mt-2 text-xl font-semibold tracking-wider text-[#E5C88F]">
                    {data.host.vendorCode}
                  </p>
                  <p className="mt-2 text-xs text-white/50">
                    Havenlay registered partner
                  </p>
                </div>
              </div>
            </section>

            {/* OVERVIEW */}
            <section className="mb-9">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0B1F3A]">
                  Listing overview
                </h2>
                <span className="text-xs text-[#929AA4]">
                  Based on your submitted properties
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  label="Total properties"
                  value={listings.length}
                  detail="All your submitted listings"
                  icon="âŒ‚"
                  accent="bg-[#F1F2F4] text-[#0B1F3A]"
                />
                <StatCard
                  label="Under review"
                  value={pending}
                  detail="Awaiting review or final decision"
                  icon="â—·"
                  accent="bg-amber-50 text-amber-700"
                />
                <StatCard
                  label="Approved"
                  value={approved}
                  detail="Successfully approved listings"
                  icon="âœ“"
                  accent="bg-emerald-50 text-emerald-700"
                />
                <StatCard
                  label="Changes required"
                  value={rejected}
                  detail="Listings requiring your attention"
                  icon="!"
                  accent="bg-red-50 text-red-700"
                />
              </div>
            </section>

            {/* LISTINGS HEADER */}
            <section>
              <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-['Playfair_Display',serif] text-2xl font-semibold text-[#0B1F3A]">
                    My properties
                  </h2>
                  <p className="mt-1 text-sm text-[#929AA4]">
                    View and manage your submitted properties.
                  </p>
                </div>

                {!editing && (
                  <button
                    onClick={startNewListing}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#17385A]"
                  >
                    <span className="text-lg text-[#D9BB82]">+</span>
                    Add a property
                  </button>
                )}
              </div>

              {/* PROPERTY FORM */}
              {editing && (
                <div className="mb-7 overflow-hidden rounded-3xl border border-[#EAE6DE] bg-white shadow-sm">
                  <div className="bg-[#0B1F3A] px-6 py-7 text-white sm:px-9">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9BB82]">
                      PROPERTY SUBMISSION
                    </p>
                    <h3 className="mt-2 font-['Playfair_Display',serif] text-2xl font-semibold">
                      {editing.id ? "Update your property" : "Add a new property"}
                    </h3>
                    <p className="mt-2 text-sm text-white/60">
                      Provide accurate information about the property you wish
                      to list.
                    </p>
                  </div>

                  <form onSubmit={save} className="space-y-8 p-6 sm:p-9">
                    <div>
                      <h4 className="mb-5 text-sm font-bold text-[#0B1F3A]">
                        01. Property information
                      </h4>

                      <div className="grid gap-5 sm:grid-cols-2">
                        {Object.entries(LABELS).map(([key, label]) => (
                          <label key={key} className="block">
                            <span className="mb-2 block text-xs font-semibold text-[#596575]">
                              {label}
                            </span>
                            <input
                              name={key}
                              required
                              type={
                                ["bedrooms", "bathrooms", "guests", "rate"].includes(key)
                                  ? "number"
                                  : "text"
                              }
                              min={
                                ["bedrooms", "bathrooms", "guests", "rate"].includes(key)
                                  ? "0"
                                  : undefined
                              }
                              step={key === "rate" ? "0.01" : "1"}
                              placeholder={`Enter ${label.toLowerCase()}`}
                              defaultValue={editing.property?.[key] || ""}
                              className={INPUT}
                            />
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-[#EEEAE3] pt-7">
                      <h4 className="mb-5 text-sm font-bold text-[#0B1F3A]">
                        02. Property description
                      </h4>

                      <label className="block">
                        <span className="mb-2 block text-xs font-semibold text-[#596575]">
                          Tell guests about your property
                        </span>
                        <textarea
                          name="description"
                          required
                          minLength={40}
                          rows={6}
                          placeholder="Describe the property, its facilities, location, features and what makes it special..."
                          defaultValue={editing.property?.description || ""}
                          className={`${INPUT} resize-y`}
                        />
                        <span className="mt-2 block text-xs text-[#929AA4]">
                          Please provide at least 40 characters.
                        </span>
                      </label>
                    </div>

                    <div className="border-t border-[#EEEAE3] pt-7">
                      <h4 className="mb-2 text-sm font-bold text-[#0B1F3A]">
                        03. Property photographs
                      </h4>
                      <p className="mb-4 text-xs leading-5 text-[#929AA4]">
                        Select at least 10 clear photographs showing the
                        property and its facilities.
                      </p>

                      <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-[#DCD5C8] bg-[#FAF9F6] p-7 text-center transition hover:border-[#C6A15B]">
                        <span className="text-3xl text-[#B69A67]">ï¼‹</span>
                        <span className="mt-3 block text-sm font-semibold text-[#0B1F3A]">
                          Choose property photographs
                        </span>
                        <span className="mt-1 block text-xs text-[#929AA4]">
                          Select a minimum of 10 images
                        </span>
                        <input
                          name="photos"
                          type="file"
                          accept="image/*"
                          multiple
                          required
                          className="sr-only"
                        />
                      </label>
                    </div>

                    <div className="border-t border-[#EEEAE3] pt-7">
                      <label className="flex items-start gap-3 rounded-xl bg-[#F8F6F1] p-4">
                        <input
                          name="ownership"
                          type="checkbox"
                          required
                          className="mt-1 h-4 w-4 accent-[#0B1F3A]"
                        />
                        <span className="text-xs leading-6 text-[#596575]">
                          I confirm that I have the right to list this property
                          and accept the Havenlay concierge terms, including
                          applicable services such as airport pickup, private
                          chef and security.
                        </span>
                      </label>
                    </div>

                    <div className="flex flex-col-reverse gap-3 border-t border-[#EEEAE3] pt-6 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(null);
                          setError("");
                        }}
                        className="rounded-xl border border-[#DED8CC] px-6 py-3.5 text-sm font-semibold text-[#596575] transition hover:bg-[#F6F4EF]"
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={busy}
                        className="rounded-xl bg-[#0B1F3A] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#17385A] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {busy ? "Submitting..." : "Submit property for review â†’"}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* PROPERTY CARDS */}
              {listings.length === 0 && !editing ? (
                <div className="rounded-3xl border border-dashed border-[#D9D3C8] bg-white px-6 py-16 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F6F4EF] text-3xl text-[#A1844E]">
                    âŒ‚
                  </div>
                  <h3 className="mt-5 font-['Playfair_Display',serif] text-2xl font-semibold text-[#0B1F3A]">
                    Your property portfolio starts here
                  </h3>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#929AA4]">
                    You haven't submitted a property yet. Add your first
                    property to begin the Havenlay listing review process.
                  </p>
                  <button
                    onClick={startNewListing}
                    className="mt-7 rounded-xl bg-[#0B1F3A] px-7 py-3.5 text-sm font-semibold text-white"
                  >
                    Add your first property
                  </button>
                </div>
              ) : (
                <div className="grid gap-5 lg:grid-cols-2">
                  {listings.map((item) => (
                    <article
                      key={item.id}
                      className="overflow-hidden rounded-2xl border border-[#EAE6DE] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="h-2 bg-gradient-to-r from-[#0B1F3A] via-[#C6A15B] to-[#E7D7B4]" />

                      <div className="p-6">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#A1844E]">
                              HAVENLAY PROPERTY
                            </p>
                            <h3 className="mt-2 text-lg font-semibold text-[#0B1F3A]">
                              {item.property?.name || "Untitled property"}
                            </h3>
                            <p className="mt-1 text-xs text-[#929AA4]">
                              {item.property?.area || "Location not provided"}
                            </p>
                          </div>

                          <Status status={item.reviewStatus} />
                        </div>

                        <div className="my-5 grid grid-cols-2 gap-3 rounded-xl bg-[#F8F7F4] p-4">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-[#929AA4]">
                              Nightly rate
                            </p>
                            <p className="mt-1 text-lg font-semibold text-[#0B1F3A]">
                              â‚¦{Number(item.property?.rate || 0).toLocaleString("en-NG")}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-[#929AA4]">
                              Property type
                            </p>
                            <p className="mt-1 text-sm font-semibold text-[#0B1F3A]">
                              {item.property?.type || "Not specified"}
                            </p>
                          </div>
                        </div>

                        {item.reviewStatus === "approved" && (
                          <p className="rounded-xl bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
                            Your property has been approved. It is listed on
                            Havenlay.
                          </p>
                        )}

                        {item.reviewStatus === "pending" && (
                          <p className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                            Your property has been submitted and is awaiting
                            review by the Havenlay team.
                          </p>
                        )}

                        {item.reviewStatus === "awaiting_super_admin" && (
                          <p className="rounded-xl bg-blue-50 p-3 text-xs leading-5 text-blue-800">
                            Your property has passed the initial review and is
                            awaiting final approval.
                          </p>
                        )}

                        {item.reviewStatus === "rejected" && (
                          <div className="rounded-xl bg-red-50 p-4">
                            <p className="text-xs font-bold text-red-800">
                              Attention required
                            </p>
                            <p className="mt-2 text-xs leading-5 text-red-700">
                              {item.reviewNote ||
                                "Please review the feedback from Havenlay."}
                            </p>
                            <button
                              onClick={() => {
                                setError("");
                                setMessage("");
                                setEditing(item);
                              }}
                              className="mt-4 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-xs font-semibold text-white"
                            >
                              Update and resubmit
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* FOOTER NOTE */}
            <div className="mt-10 border-t border-[#E4DFD5] pt-6 text-center">
              <p className="text-xs text-[#929AA4]">
                Need assistance with your listings? Contact the Havenlay team
                through your registered support channel.
              </p>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

