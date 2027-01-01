
"use client";

import Link from "next/link";
import { whatsapp, whatsappLink } from "@/lib/whatsapp";

export default function ContactPage() {
  const send = (e) => {
    e.preventDefault();

    const form = new FormData(e.currentTarget);
    const name = form.get("name");
    const email = form.get("email");
    const subject = form.get("subject");
    const message = form.get("message");

    const emailLine = email ? `\nEmail: ${email}` : "";

    const text = `Hello Havenlay,

${message}

Subject: ${subject}
Name: ${name}${emailLine}`;

    window.open(
      whatsappLink(text),
      "_blank",
      "noopener,noreferrer"
    );
  };

  const contactOptions = [
    {
      number: "01",
      title: "Stay enquiries",
      description:
        "Looking for a beautiful place to stay? Let us help you find the right space.",
      action: "Enquire on WhatsApp",
      message: "Hello Havenlay, I would like to make an enquiry about booking a stay.",
    },
    {
      number: "02",
      title: "Concierge services",
      description:
        "Need airport pickup, a private chef or another personalised service?",
      action: "Discuss a service",
      message: "Hello Havenlay, I would like to enquire about your concierge services.",
    },
    {
      number: "03",
      title: "Property partnerships",
      description:
        "Own a property or interested in working with Havenlay? We would love to hear from you.",
      action: "Contact our team",
      message: "Hello Havenlay, I am interested in discussing a property partnership.",
    },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#f6f2ea] text-[#14233a]">

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#0b1f3a] px-5 pb-20 pt-40 sm:px-8 sm:pb-24">
        <div className="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-[290px] w-[290px] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute bottom-0 left-1/2 h-px w-3/4 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#c6a15b]/40 to-transparent" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-7 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#e4d2a8]">
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            <span className="text-white/30">/</span>
            <span>Contact</span>
          </div>

          <div className="max-w-3xl">
            <span className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#c6a15b]">
              We'd love to hear from you
            </span>

            <h1 className="mt-6 font-['Playfair_Display'] text-5xl leading-[1.08] tracking-tight text-white sm:text-6xl md:text-7xl">
              Let's make your
              <span className="block italic text-[#e4d2a8]">
                next stay special.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-[#c9d3e0] sm:text-lg">
              Whether you're planning a stay, exploring our concierge
              services or looking to partner with us, we're here to help
              make things easy.
            </p>
          </div>
        </div>
      </section>

      {/* CONTACT CONTENT */}
      <section className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">

          {/* LEFT SIDE */}
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#1f4fd1]">
              Get in touch
            </span>

            <h2 className="mt-4 max-w-md font-['Playfair_Display'] text-4xl leading-tight tracking-tight text-[#0b1f3a] sm:text-5xl">
              Good experiences start with a conversation.
            </h2>

            <p className="mt-6 max-w-md text-sm leading-8 text-[#6b778a]">
              Tell us what you have in mind. Our team will be happy to
              guide you through the next steps and help you find what
              works best.
            </p>

            {/* WHATSAPP CARD */}
            <a
              href={whatsapp.general}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-10 flex items-center gap-5 rounded-2xl border border-[#e3ddd1] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-[#c6a15b] hover:shadow-xl sm:p-6"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0b1f3a] text-[#e4d2a8]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  className="h-6 w-6"
                >
                  <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-5.1A8.5 8.5 0 1 1 21 11.5Z" />
                  <path d="M8.5 9.5c.4 2 2 3.6 4 4l1.3-1.1 2 1c-.3 1.5-1.4 2.2-2.7 2-3.4-.6-6-3.2-6.5-6.5-.2-1.3.5-2.4 2-2.7l1 2-1.1 1.3Z" />
                </svg>
              </div>

              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6b778a]">
                  WhatsApp
                </span>
                <p className="mt-1 text-lg font-semibold text-[#0b1f3a]">
                  +234 904 578 8664
                </p>
                <p className="mt-1 text-xs text-[#6b778a]">
                  Chat directly with our team
                </p>
              </div>

              <span className="text-xl text-[#c6a15b]">↗</span>
            </a>

            {/* OTHER CONTACT ROUTES */}
            <div className="mt-8 space-y-6">
              <div className="flex gap-4">
                <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#efeae0] text-[#1f4fd1]">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4">
                    <path d="M12 21s7-5.5 7-12a7 7 0 1 0-14 0c0 6.5 7 12 7 12Z" />
                    <circle cx="12" cy="9" r="2.3" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#0b1f3a]">
                    Our location
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-[#6b778a]">
                    Lagos, Nigeria
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#efeae0] text-[#1f4fd1]">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#0b1f3a]">
                    Enquiries
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-[#6b778a]">
                    Send us a message anytime. We'll get back to you as
                    soon as possible.
                  </p>
                </div>
              </div>
            </div>

            {/* SMALL NOTE */}
            <div className="mt-12 border-l-2 border-[#c6a15b] pl-5">
              <p className="font-['Playfair_Display'] text-xl italic leading-relaxed text-[#0b1f3a]">
                "Thoughtful stays. Personal touches. Memorable moments."
              </p>
            </div>
          </div>

          {/* RIGHT SIDE - FORM */}
          <div className="rounded-3xl border border-[#e3ddd1] bg-white p-6 shadow-[0_20px_60px_rgba(11,31,58,0.06)] sm:p-9 lg:p-11">
            <div className="mb-9">
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#1f4fd1]">
                Send an enquiry
              </span>

              <h2 className="mt-3 font-['Playfair_Display'] text-3xl text-[#0b1f3a] sm:text-4xl">
                How can we help?
              </h2>

              <p className="mt-3 text-sm leading-7 text-[#6b778a]">
                Fill in the details below and we'll help you take it
                from there.
              </p>
            </div>

            <form onSubmit={send} className="space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="mb-2 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6b778a]">
                    Your name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-[#e3ddd1] bg-[#f6f2ea] px-4 py-4 text-sm text-[#14233a] outline-none transition placeholder:text-[#9aa3b0] focus:border-[#1f4fd1] focus:ring-2 focus:ring-[#1f4fd1]/10"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="mb-2 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6b778a]">
                    Email address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#e3ddd1] bg-[#f6f2ea] px-4 py-4 text-sm text-[#14233a] outline-none transition placeholder:text-[#9aa3b0] focus:border-[#1f4fd1] focus:ring-2 focus:ring-[#1f4fd1]/10"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="mb-2 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6b778a]">
                  What is this about?
                </label>
                <select
                  id="subject"
                  name="subject"
                  required
                  defaultValue=""
                  className="w-full appearance-none rounded-xl border border-[#e3ddd1] bg-[#f6f2ea] px-4 py-4 text-sm text-[#14233a] outline-none transition focus:border-[#1f4fd1] focus:ring-2 focus:ring-[#1f4fd1]/10"
                >
                  <option value="" disabled>
                    Select an enquiry type
                  </option>
                  <option value="Booking a stay">Booking a stay</option>
                  <option value="Concierge services">Concierge services</option>
                  <option value="Property partnership">Property partnership</option>
                  <option value="General enquiry">General enquiry</option>
                  <option value="Other">Something else</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="mb-2 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6b778a]">
                  Your message
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={6}
                  placeholder="Tell us a little about what you need..."
                  className="w-full resize-y rounded-xl border border-[#e3ddd1] bg-[#f6f2ea] px-4 py-4 text-sm leading-7 text-[#14233a] outline-none transition placeholder:text-[#9aa3b0] focus:border-[#1f4fd1] focus:ring-2 focus:ring-[#1f4fd1]/10"
                />
              </div>

              <button
                type="submit"
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#0b1f3a] px-6 py-4 text-sm font-semibold text-white transition duration-300 hover:bg-[#14305a] hover:shadow-lg"
              >
                Send enquiry on WhatsApp
                <span className="text-lg text-[#e4d2a8] transition-transform group-hover:translate-x-1">
                  →
                </span>
              </button>

              <p className="text-center text-[11px] leading-6 text-[#8a95a5]">
                Your enquiry will open in WhatsApp so you can review and
                send your message directly to our team.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* ENQUIRY CATEGORIES */}
      <section className="border-t border-[#e3ddd1] bg-white px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 max-w-xl">
            <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#1f4fd1]">
              Here to assist
            </span>
            <h2 className="mt-3 font-['Playfair_Display'] text-3xl text-[#0b1f3a] sm:text-4xl">
              Whatever brings you to Havenlay.
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {contactOptions.map((item) => (
              <div
                key={item.number}
                className="group rounded-2xl border border-[#e3ddd1] bg-[#f6f2ea] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#c6a15b] hover:shadow-xl"
              >
                <span className="font-['Playfair_Display'] text-3xl text-[#c6a15b]">
                  {item.number}
                </span>

                <h3 className="mt-6 font-['Playfair_Display'] text-2xl text-[#0b1f3a]">
                  {item.title}
                </h3>

                <p className="mt-3 min-h-[72px] text-sm leading-7 text-[#6b778a]">
                  {item.description}
                </p>

                <a
                  href={whatsappLink(item.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 inline-flex items-center gap-2 text-xs font-bold text-[#0b1f3a] transition hover:text-[#1f4fd1]"
                >
                  {item.action}
                  <span className="text-base transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#0b1f3a] px-7 py-14 text-center sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full border border-white/10" />

          <div className="relative mx-auto max-w-2xl">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#c6a15b]">
              Your next experience awaits
            </span>

            <h2 className="mt-5 font-['Playfair_Display'] text-4xl leading-tight text-white sm:text-5xl">
              Ready to experience
              <span className="block italic text-[#e4d2a8]">
                Havenlay?
              </span>
            </h2>

            <p className="mx-auto mt-5 max-w-lg text-sm leading-8 text-[#c9d3e0]">
              Explore thoughtfully selected stays and personalised
              services designed to make every moment count.
            </p>

            <Link
              href="/stays"
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#c6a15b] px-7 py-4 text-sm font-bold text-[#0b1f3a] transition hover:bg-[#e4d2a8]"
            >
              Explore our stays
              <span>→</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
