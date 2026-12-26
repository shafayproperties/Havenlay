import { STAYS } from "../components/data";
import StaysExplorer from "./StaysExplorer";

export const metadata = {
  title: "Stays | Shafay Properties",
  description: "Verified luxury shortlets across Lagos.",
};

export default function StaysPage() {
  return (
    <main className="relative isolate min-h-screen">
      {/* Full-page background photo. Swap /vill.png for any image in /public. */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-20 bg-[url('/lag.png')] bg-cover bg-center"
      />
      {/* Navy wash so text stays readable on any photo */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,20,35,0.82)_0%,rgba(8,20,35,0.55)_40%,rgba(8,20,35,0.92)_100%)]"
      />

      <StaysExplorer stays={STAYS} />
    </main>
  );
}