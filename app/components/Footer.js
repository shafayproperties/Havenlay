import Link from "next/link";
import { whatsapp } from "@/lib/whatsapp";

export default function Footer(){
  return (
    <footer className="footer relative z-10">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand">
              <span className="brandmark">H</span>
              <span>Havenlay</span>
            </Link>
            <p>Verified luxury shortlets across Lagos, with concierge services for guests who expect more. Airport pickup, private chefs, and executive security — arranged by Havenlay.</p>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              <li><Link href="/stays">All stays</Link></li>
              <li><Link href="/concierge">Concierge</Link></li>
              <li><Link href="/hosts">List your property</Link></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><Link href="/about">About Havenlay</Link></li>
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/privacy">Privacy Policy</Link></li>
              <li><a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a></li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li><a href={whatsapp.general}>+234 904 578 8664</a></li>
              <li><a href="mailto:hello@shafayproperties.com">hello@shafayproperties.com</a></li>
              <li>Lagos, Nigeria</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Havenlay. All rights reserved.</span>
          <div className="socials">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">IG</a>
            <a href={whatsapp.general} target="_blank" rel="noreferrer" aria-label="WhatsApp">WA</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
