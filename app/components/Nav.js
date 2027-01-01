"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { whatsapp } from "@/lib/whatsapp";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/stays", label: "Stays" },
  { href: "/concierge", label: "Concierge" },
  { href: "/hosts", label: "List Property" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const WHATSAPP = whatsapp.general;

const isActive = (path, href) =>
  href === "/" ? path === "/" : path === href || path.startsWith(href + "/");

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="icon" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M17.5 6.5a7.5 7.5 0 0 0-12 9L4 20l4.5-1.5a7.5 7.5 0 0 0 9-12Z" />
    </svg>
  );
}

function LoginIcon() {
  return (
    <svg viewBox="0 0 24 24" className="icon" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

export default function Nav() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(null);

  const headerRef = useRef(null);
  const listRef = useRef(null);
  const itemRefs = useRef({});

  /* Scroll: condense the bar and drive the gold progress line (--p) */
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 12);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      headerRef.current?.style.setProperty("--p", String(p));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  /* Sliding indicator: follows the hovered link, otherwise rests on the active page */
  const moveIndicator = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const target = hovered ?? LINKS.find((l) => isActive(path, l.href))?.href;
    const el = target ? itemRefs.current[target] : null;
    if (!el) {
      list.style.setProperty("--ind-o", "0");
      return;
    }
    list.style.setProperty("--ind-x", `${el.offsetLeft}px`);
    list.style.setProperty("--ind-w", `${el.offsetWidth}px`);
    list.style.setProperty("--ind-o", "1");
  }, [hovered, path]);

  useEffect(() => {
    moveIndicator();
  }, [moveIndicator]);

  useEffect(() => {
    window.addEventListener("resize", moveIndicator);
    if (document.fonts?.ready) document.fonts.ready.then(moveIndicator);
    return () => window.removeEventListener("resize", moveIndicator);
  }, [moveIndicator]);

  /* Close the mobile sheet on navigation */
  useEffect(() => {
    setOpen(false);
  }, [path]);

  /* Lock page scroll and allow Escape while the sheet is open */
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      ref={headerRef}
      className={`snav${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}
    >
      <div className="snav-bar">
        <Link href="/" className="snav-brand" aria-label="Havenlay, home">
          <span className="snav-mark">H</span>
          <span className="snav-name">
            Havenlay
          </span>
        </Link>

        <nav
          className="snav-links"
          ref={listRef}
          aria-label="Main"
          onMouseLeave={() => setHovered(null)}
        >
          <span className="snav-ind" aria-hidden="true" />
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              ref={(el) => {
                itemRefs.current[l.href] = el;
              }}
              className={isActive(path, l.href) ? "is-active" : ""}
              aria-current={isActive(path, l.href) ? "page" : undefined}
              onMouseEnter={() => setHovered(l.href)}
              onFocus={() => setHovered(l.href)}
              onBlur={() => setHovered(null)}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="snav-actions">
          <a
            href={WHATSAPP}
            target="_blank"
            rel="noreferrer"
            className="snav-wa"
            aria-label="Chat on WhatsApp"
          >
            <WhatsAppIcon />
            <span>WhatsApp</span>
          </a>
          <Link href="https://vendor.shafayproperties.com" className="snav-wa" aria-label="Vendor login">
            <LoginIcon />
            <span>Login</span>
          </Link>
          <Link href="/stays" className="snav-cta">
            Book a stay
          </Link>
          <button
            type="button"
            className="snav-burger"
            aria-expanded={open}
            aria-controls="snav-sheet"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      {/* Full-screen menu for phones and tablets */}
      <div id="snav-sheet" className="snav-sheet" aria-hidden={!open}>
        <nav className="snav-sheet-links" aria-label="Mobile">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={isActive(path, l.href) ? "is-active" : ""}
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="snav-sheet-foot">
          <div className="snav-sheet-actions">
            <Link href="/stays" className="snav-cta" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
              Book a stay
            </Link>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noreferrer"
              className="snav-wa snav-wa--full"
              tabIndex={open ? 0 : -1}
            >
              <WhatsAppIcon />
              <span>WhatsApp</span>
            </a>
          </div>
          <Link href="https://vendor.shafayproperties.com" className="snav-wa snav-wa--full" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
            <LoginIcon />
            <span>Vendor login</span>
          </Link>
          <p>Luxury shortlets, with the concierge touch.</p>
        </div>
      </div>
    </header>
  );
}
