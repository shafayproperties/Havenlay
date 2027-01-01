import Link from "next/link";
import { STAYS, ADDONS, money } from "./components/data";
import StayCard from "./components/StayCard";
import { typeOf } from "./stays/type";

export default function Home() {
  return (
    <main className="home">
      {/* HERO */}
      <section className="hero">
        <div className="hero-scrim" aria-hidden="true" />

        <div className="container hero-inner">
          <div className="hero-copy">
            <div className="eyebrow">DECEMBER, DONE DIFFERENTLY</div>
            <h1>
              Luxury shortlets,
              <br />
              with the <em>concierge touch.</em>
            </h1>
            <p>
              Verified stays across Lagos. Airport pickup, private chefs, and
              executive security — arranged for you before you land.
            </p>
          </div>

          <form className="search-panel" action="/stays" method="get">
            <div className="search-field">
              <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
              </svg>
              <div>
                <small>WHERE TO</small>
                <input name="q" placeholder="Area or neighbourhood" />
              </div>
            </div>
            <div className="search-field">
              <div>
                <small>PROPERTY TYPE</small>
                <select name="type">
                  <option value="All">All stays</option>
                  {[...new Set(STAYS.map(typeOf))].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="search-field">
              <div>
                <small>BUDGET / NIGHT</small>
                <select name="budget">
                  <option value="">Any budget</option>
                  <option value="150000">Up to ₦150k</option>
                  <option value="250000">Up to ₦250k</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary">
              Find a stay
            </button>
          </form>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="trust">
        <div className="container">
          <div className="trust-grid">
            <div className="trust-item"><strong>01</strong><span>Vendor verification</span></div>
            <div className="trust-item"><strong>02</strong><span>Curated listings</span></div>
            <div className="trust-item"><strong>03</strong><span>Concierge add-ons</span></div>
            <div className="trust-item"><strong>04</strong><span>No account needed</span></div>
          </div>
        </div>
      </section>

      {/* FEATURED STAYS */}
      <section className="section home-stays">
        <div className="container">
          <div className="section-head">
            <div>
              <div className="eyebrow dark">FEATURED STAYS</div>
              <h2>
                Spaces worth <em>coming back to.</em>
              </h2>
              <p>
                Each home is vetted, photographed in person, and backed by the
                Havenlay team.
              </p>
            </div>
            <Link href="/stays" className="btn btn-outline">
              View all stays →
            </Link>
          </div>
          <div className="stay-grid">
            {STAYS.slice(0, 3).map((s) => (
              <StayCard key={s.id} stay={s} />
            ))}
          </div>
        </div>
      </section>

      {/* CONCIERGE */}
      <section className="section home-concierge">
        <div className="container">
          <div className="section-head">
            <div>
              <div className="eyebrow">HAVENLAY CONCIERGE</div>
              <h2>
                Arrive. <em>Everything is ready.</em>
              </h2>
              <p>
                Add-on services arranged by Havenlay in partnership with your host
                — available for the full duration of your stay.
              </p>
            </div>
            <Link href="/concierge" className="btn btn-outline">
              Explore concierge →
            </Link>
          </div>
          <div className="addon-grid">
            {ADDONS.map((a) => (
              <div key={a.id} className="addon-card">
                <div className="addon-icon">
                  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    {a.icon === "plane" && <path d="M2 16l20-6-20-6 6 6-6 6z" />}
                    {a.icon === "chef" && (
                      <path d="M7 21h10M6 9a4 4 0 1 1 4-4 4 4 0 0 1 4 0 4 4 0 1 1 4 4v6H6V9z" />
                    )}
                    {a.icon === "shield" && (
                      <path d="M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6l8-4z" />
                    )}
                  </svg>
                </div>
                <h3>{a.name}</h3>
                <p>{a.desc}</p>
                <div className="addon-price">
                  {money(a.price)} · {a.unit}
                </div>
              </div>
            ))}
          </div>
          <div className="addon-note">
            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4M12 16h.01" />
            </svg>
            <p>
              All concierge services are arranged by Havenlay and
              coordinated with your host. Hosts are notified in advance and
              consent is confirmed before each guest&apos;s arrival.
            </p>
          </div>
        </div>
      </section>

      {/* HOST CTA */}
      <section className="section home-host">
        <div className="container">
          <div className="host-cta">
            <div className="host-copy">
              <div className="eyebrow">FOR PROPERTY OWNERS</div>
              <h2>
                Your space deserves
                <br />
                the right <em>guest.</em>
              </h2>
              <p>
                List with Havenlay and tap into a concierge-ready guest base. We
                handle vetting, payments, and add-on coordination — you simply
                host.
              </p>
              <Link href="/hosts" className="btn btn-primary">
                Become a host →
              </Link>
            </div>
            <div className="host-photo" />
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="section home-values">
        <div className="container">
          <div className="values-grid">
            <div className="value-card">
              <div className="value-icon">
                <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z" />
                </svg>
              </div>
              <h3>Real spaces</h3>
              <p>
                Every listing is photographed and verified in person by our team
                before it goes live.
              </p>
            </div>
            <div className="value-card">
              <div className="value-icon">
                <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="m5 12 4 4L19 6" />
                </svg>
              </div>
              <h3>Verified vendors</h3>
              <p>
                Hosts submit identity and ownership documents. Only approved
                properties are listed.
              </p>
            </div>
            <div className="value-card">
              <div className="value-icon">
                <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
                </svg>
              </div>
              <h3>Concierge-first</h3>
              <p>
                Book directly, pay securely, and let us handle the airport,
                chef, and security details.
              </p>
            </div>
          </div>
        </div>
      </section>


    </main>
  );
}
