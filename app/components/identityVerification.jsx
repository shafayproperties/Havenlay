"use client";
import { useState } from "react";

export default function IdentityVerification({
  hostId,
  fullName,
  email,
  onComplete,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [link, setLink] = useState("");
  const [verificationId, setVerificationId] = useState("");

  async function startVerification() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/ninjaVerify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostId, fullName, email }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error || "Could not start verification.");
      } else {
        setLink(data.url);
        setVerificationId(data.verificationId);
        window.open(data.url, "_blank", "noopener,noreferrer");
      }
    } catch {
      setError("Could not reach the verification service.");
    } finally {
      setLoading(false);
    }
  }

  async function checkResult() {
    if (!verificationId) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/ninjaVerify?id=${encodeURIComponent(verificationId)}&hostId=${encodeURIComponent(hostId)}`);
      const data = await res.json();
      if (data.success) {
        onComplete?.({ success: true });
      } else if (
        data.outcome === "face_mismatch" ||
        data.outcome === "liveness_failed" ||
        data.outcome === "mismatch" ||
        data.outcome === "not_found" ||
        data.outcome === "suspended"
      ) {
        onComplete?.({ success: false, error: `Verification outcome: ${data.outcome}` });
      } else {
        setError("The verification is not complete yet. Finish on the Ninja page and check again.");
      }
    } catch {
      setError("Could not check verification result.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {!link ? (
        <button
          type="button"
          onClick={startVerification}
          disabled={loading}
          className="inline-flex h-12 items-center justify-center rounded-xl bg-[#C6A15B] px-7 text-sm font-bold text-[#0B1F3A] hover:bg-[#d4b06a] disabled:opacity-40"
        >
          {loading ? "Opening secure verification…" : "Start secure face verification"}
        </button>
      ) : (
        <div className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-white/5 p-5">
          <p className="text-sm text-white/80">
            Complete the face and liveness check on the Ninja page, then click Check result.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-white/30 px-4 text-xs font-semibold text-white hover:border-[#C6A15B]"
            >
              Reopen Ninja page
            </a>
            <button
              type="button"
              onClick={checkResult}
              disabled={loading}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-[#C6A15B] px-5 text-xs font-bold text-[#0B1F3A] hover:bg-[#d4b06a] disabled:opacity-40"
            >
              {loading ? "Checking…" : "Check result"}
            </button>
          </div>
        </div>
      )}
      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  );
}