"use client";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";

const BTN =
  "inline-flex h-12 items-center justify-center self-start rounded-xl bg-[#C6A15B] px-7 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#d4b06a] disabled:cursor-not-allowed disabled:opacity-40";

export default function IdentityVerification({ bvn, disabled, onComplete }) {
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [message, setMessage] = useState("");
  const boxRef = useRef(null);

  useEffect(() => {
    const box = boxRef.current;
    return () => box?.replaceChildren();
  }, []);

  function closeWidget() {
    boxRef.current?.replaceChildren();
    setOpen(false);
  }

  async function checkResult(current) {
    setBusy(true);
    setMessage("Checking your result…");
    try {
      const query = new URLSearchParams({
        referenceId: current.referenceId,
        token: current.token,
      });
      const res = await fetch(`/api/dojah?${query}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.status === "pending") {
        setMessage("Your result is not ready yet. Check again in a moment.");
      } else {
        setSession(null);
        setMessage("");
        onComplete({
          status: data.status,
          error: data.status === "failed" ? "Verification failed. Please try again." : "",
        });
      }
    } catch (err) {
      setMessage(err.message || "Could not check your result.");
    } finally {
      setBusy(false);
    }
  }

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
      setOpen(true);

      const connect = new window.Connect({
        config: { ucode: data.ucode },
        embed: true,
        container: "#dojah-widget",
        onSuccess: () => {
          closeWidget();
          checkResult(data);
        },
        onError: () => {
          closeWidget();
          setMessage("The camera check hit a problem. Please try again.");
        },
        onClose: closeWidget,
      });
      connect.setup();
      connect.open();
    } catch (err) {
      closeWidget();
      setMessage(err.message || "Could not start verification.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Script src="https://widget.dojah.io/widget.js" onReady={() => setReady(true)} />

      {!open && (
        <button type="button" onClick={start} disabled={disabled || !ready || busy} className={BTN}>
          {busy ? "Please wait…" : "Start verification"}
        </button>
      )}

      {!open && session && (
        <button
          type="button"
          onClick={() => checkResult(session)}
          disabled={busy}
          className="self-start text-sm font-semibold text-[#E3C27A] underline disabled:opacity-40"
        >
          Check result
        </button>
      )}

      <div
        id="dojah-widget"
        ref={boxRef}
        className={open ? "h-[680px] w-full overflow-hidden rounded-2xl bg-white [&_iframe]:h-full [&_iframe]:w-full" : "hidden"}
      />

      {message && <p className="m-0 text-sm text-white/80">{message}</p>}
    </div>
  );
}
