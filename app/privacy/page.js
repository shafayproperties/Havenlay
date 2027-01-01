import Link from "next/link";

export const metadata = { title: "Privacy Policy | Havenlay" };

const EMAIL = "hello@shafayproperties.com";

const SECTIONS = [
  ["Who we are", [
    "Havenlay, operated by Shafay Properties Ltd (\"Havenlay\", \"we\", \"us\") is a shortlet and property booking company based in Lagos, Nigeria. We are responsible for the personal data collected through this website. This policy is guided by the Nigeria Data Protection Act 2023.",
  ]],
  ["What we collect", [
    "Account details: your name, phone number, email address and password.",
    "Identity details (hosts): your Bank Verification Number (BVN), a live selfie, and the identity record used to check them.",
    "Address and property details (hosts): your home address, the property address, description, rate, and details of photos or videos you add.",
    "Booking and enquiry details: information you give us when you book a stay, request a service or contact us.",
    "Technical details: information such as your IP address, device, browser and, if you allow it, location.",
  ]],
  ["Identity verification", [
    "Hosts are verified through Dojah, our identity verification provider. With your consent, your BVN and live selfie are processed to check that you are a real person and that your face matches the BVN record. The camera check is provided by Dojah inside our website.",
    "We do not save your BVN or selfie in our own account database. We keep your verification status. Dojah processes and may retain verification data under its own privacy terms.",
    "A selfie used for face matching is sensitive personal data. You may refuse or withdraw consent, but we cannot approve a host account without verification.",
  ]],
  ["Why we use your data", [
    "To create and secure your account and send verification codes (to provide our service).",
    "To verify your identity (with your consent).",
    "To review properties, manage listings and bookings, and provide services you ask for (to perform our agreement with you).",
    "To prevent fraud and impersonation, and to meet legal obligations.",
  ]],
  ["Who we share it with", [
    "Service providers that run our website: Dojah (identity verification), Supabase (database and sign in), Resend (email) and Vercel (hosting).",
    "Guests, who see listing details. A property's full address is shared only after booking.",
    "Concierge partners such as drivers, chefs or security providers, only with what they need to deliver a requested service.",
    "Authorities, where the law requires it. We do not sell your personal data.",
  ]],
  ["Transfers outside Nigeria", [
    "Some of our service providers may process data outside Nigeria. Where this happens, we aim to rely on safeguards permitted by Nigerian data protection law.",
  ]],
  ["How long we keep it", [
    "We keep personal data only as long as needed to run your account, complete bookings, prevent fraud and meet legal obligations. After that we delete or anonymise it. You can ask us to delete your account.",
  ]],
  ["Cookies", [
    "We use an essential sign in cookie for hosts, which lasts up to 7 days. Our verification provider may use its own cookies or similar tools during the identity check.",
  ]],
  ["Security", [
    "We use measures such as encrypted connections and restricted access to protect your data. No system is completely secure. Keep your password and email codes private.",
  ]],
  ["Your rights", [
    "You may ask to access, correct, delete or receive a copy of your data, object to or restrict its use, and withdraw consent. Withdrawing consent does not affect processing already done.",
    `To make a request, email ${EMAIL}. You may also complain to the Nigeria Data Protection Commission.`,
  ]],
  ["Children and changes", [
    "Our services are for adults aged 18 and over.",
    "We may update this policy and will post the new version and date on this page.",
  ]],
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#08141f] px-4 pb-24 pt-36 text-white">
      <article className="mx-auto flex max-w-3xl flex-col gap-10">
        <header className="flex flex-col gap-3">
          <h1 className="font-['Playfair_Display',serif] text-5xl">
            Privacy <em className="italic text-[#E3C27A]">Policy</em>
          </h1>
          <p className="text-sm text-white/60">Last updated: 26 December 2026</p>
        </header>

        {SECTIONS.map(([title, items], i) => (
          <section key={title} className="flex flex-col gap-3 border-t border-white/10 pt-6">
            <h2 className="text-xl font-semibold text-[#E4D2A8]">{i + 1}. {title}</h2>
            {items.map((text) => (
              <p key={text} className="text-sm leading-relaxed text-white/80">{text}</p>
            ))}
          </section>
        ))}

        <p className="border-t border-white/10 pt-6 text-sm text-white/80">
          Questions? Email <a href={`mailto:${EMAIL}`} className="text-[#E3C27A] underline">{EMAIL}</a>.{" "}
          <Link href="/" className="underline">Back to home</Link>
        </p>
      </article>
    </main>
  );
}
