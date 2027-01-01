"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { STAYS, money } from "../components/data";

export default function StaysPage() {
  const [area, setArea] = useState("");
  const [type, setType] = useState("All");
  const [budget, setBudget] = useState("");

  const types = ["All", ...new Set(STAYS.map((stay) => stay.type))];

  const filtered = useMemo(() => {
    return STAYS.filter((stay) => {
      const matchesArea =
        stay.location.toLowerCase().includes(area.toLowerCase()) ||
        stay.name.toLowerCase().includes(area.toLowerCase());

      const matchesType = type === "All" || stay.type === type;
      const matchesBudget = !budget || stay.price <= Number(budget);

      return matchesArea && matchesType && matchesBudget;
    });
  }, [area, type, budget]);

  return (
    <main className="min-h-screen bg-[#F6F2EA] px-5 pb-20 pt-32 text-[#1A1511] sm:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#A17C3E]">
            HAVENLAY COLLECTION
          </p>
          <h1 className="mt-3 font-serif text-4xl sm:text-6xl">
            Find your next stay.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#625B52]">
            Explore the Havenlay accommodation experience, with concierge
            services available to make every stay more comfortable.
          </p>
        </div>

        <div className="mb-10 grid gap-4 rounded-3xl border border-[#DED6C9] bg-white p-5 shadow-sm sm:grid-cols-3">
          <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-wider">
            Area or property
            <input
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="Search Lagos..."
              className="h-12 rounded-xl border border-[#DED6C9] px-4 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#C6A15B]"
            />
          </label>

          <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-wider">
            Property type
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="h-12 rounded-xl border border-[#DED6C9] bg-white px-4 text-sm font-normal normal-case tracking-normal outline-none"
            >
              {types.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-wider">
            Maximum nightly budget
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="h-12 rounded-xl border border-[#DED6C9] bg-white px-4 text-sm font-normal normal-case tracking-normal outline-none"
            >
              <option value="">Any budget</option>
              <option value="150000">₦150,000</option>
              <option value="200000">₦200,000</option>
              <option value="250000">₦250,000</option>
              <option value="350000">₦350,000</option>
            </select>
          </label>
        </div>

        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="font-serif text-2xl">Explore stays</h2>
          <span className="text-sm text-[#756D63]">
            {filtered.length} results
          </span>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((stay) => (
            <Link
              key={stay.id}
              href={`/stays/${stay.slug}`}
              className="group overflow-hidden rounded-3xl border border-[#E3DCCE] bg-white transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={stay.image}
                  alt={stay.name}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#4B4030]">
                  Demonstration listing
                </span>
              </div>

              <div className="p-5">
                <p className="text-xs text-[#8A7656]">{stay.location}</p>
                <h3 className="mt-2 font-serif text-2xl">{stay.name}</h3>
                <p className="mt-3 text-sm text-[#756D63]">
                  {stay.bed} beds · {stay.bath} baths · {stay.guests} guests
                </p>
                <div className="mt-5 border-t border-[#EEE9E0] pt-4">
                  <span className="font-semibold text-[#98733A]">
                    {money(stay.price)}
                  </span>
                  <span className="text-xs text-[#756D63]"> / night · Preview price</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="rounded-3xl border border-dashed border-[#CFC5B5] py-16 text-center">
            <h3 className="font-serif text-2xl">No matching stays</h3>
            <p className="mt-2 text-sm text-[#756D63]">
              Try changing your search filters.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
