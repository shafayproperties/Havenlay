"use client";
import { useEffect, useState } from "react";

const BTN =
  "inline-flex h-12 items-center justify-center self-start rounded-xl bg-[#C6A15B] px-7 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#d4b06a] disabled:cursor-not-allowed disabled:opacity-40";

export default function IdentityVerification({ bvn, disabled, onComplete }) {
  const [busy, setBusy] = useState(false);
  const [session, setSession] = useState(null);
  const [message, setMessage] = useState("");

  // Asks your server for the result. Resolves true once there is a final answer.
  async function checkResult(current) {
    const query = new URLSearchParams({
      referenceId: current.referenceId,
      token: current.token,
    });
    const res = await fetch(`/api/dojah?${query}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    if (data.status === "pending") return false;

    setSession(null);
    onComplete({
      status: data.status,
      error: data.status === "failed" ? "Verification failed. Please try again." : "",
    });
    return true;
  }

  // While the camera check is open, look for the result every 5 seconds
  useEffect(() => {
    if (!session) return;
    let stopped = false;
    let timer;
    const poll = async () => {
      let done = false;
      try {
        done = await checkResult(session);
      } catch {
        // Temporary error: try again on the next round
      }
      if (!done && !stopped) timer = setTimeout(poll, 5000);
    };
    timer = setTimeout(poll, 5000);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [session]);

  async function start() {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/dojah", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bvn }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSession(data);
    } catch (err) {
      setMessage(err.message || "Could not start verification.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {!session ? (
        <button type="button" onClick={start} disabled={disabled || busy} className={BTN}>
          {busy ? "Please wait…" : "Start verification"}
        </button>
      ) : (
        <>
          <iframe
            title="Identity verification"
            src={`https://identity.dojah.io/verify/${encodeURIComponent(session.ucode)}`}
            allow="camera; microphone; geolocation"
            className="h-[680px] w-full rounded-2xl border-0 bg-white"
          />
          <button
            type="button"
            onClick={() => setSession(null)}
            className="self-start text-sm font-semibold text-[#E3C27A] underline"
          >
            Cancel
          </button>
        </>
      )}

      {message && <p className="m-0 text-sm text-white/80">{message}</p>}
    </div>
  );
}