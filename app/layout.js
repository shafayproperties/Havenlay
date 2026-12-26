import "./globals.css";
import Nav from "./components/Nav";
import Footer from "./components/Footer";

export const metadata = {
  title: "Shafay Properties Ltd | Luxury Shortlets & Concierge",
  description: "Verified luxury shortlets with airport pickup, private chefs, and executive security. Book directly — no app needed."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        {children}
        <Footer />
      </body>
    </html>
  );
}