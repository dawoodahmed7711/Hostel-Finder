"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const cities = [
  "Bahawalpur",
  "Faisalabad",
  "Islamabad",
  "Karachi",
  "Lahore",
  "Multan",
];

export default function HomeSearch() {
  const router = useRouter();
  const [city, setCity] = useState("");
  const [location, setLocation] = useState("");
  const [query, setQuery] = useState("");

  function search(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (city) params.set("city", city);
    if (location.trim()) params.set("location", location.trim());
    if (query.trim()) params.set("q", query.trim());
    router.push(`/explore${params.size ? `?${params.toString()}` : ""}`);
  }

  return (
    <form
      onSubmit={search}
      className="w-full rounded-2xl border border-white/60 bg-white p-3 shadow-[0_24px_70px_rgba(0,0,0,.2)] sm:p-4"
    >
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1fr_1.15fr_1fr_auto]">
        <label className="block rounded-xl bg-[#F1F1EC] px-4 py-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#454744]">City</span>
          <select
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className="mt-1 block w-full border-0 bg-transparent p-0 text-sm text-[#242424] outline-none focus:ring-0"
          >
            <option value="">All cities</option>
            {cities.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label className="block rounded-xl bg-[#F1F1EC] px-4 py-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#454744]">Area or address</span>
          <input
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="e.g. Johar Town, H-12"
            className="mt-1 block w-full border-0 bg-transparent p-0 text-sm text-[#242424] outline-none placeholder:text-[#767774] focus:ring-0"
          />
        </label>
        <label className="block rounded-xl bg-[#F1F1EC] px-4 py-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#454744]">Hostel or keyword</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Hostel name or city"
            className="mt-1 block w-full border-0 bg-transparent p-0 text-sm text-[#242424] outline-none placeholder:text-[#767774] focus:ring-0"
          />
        </label>
        <button className="inline-flex items-center justify-center gap-2 rounded-full bg-[#064E3B] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#0B513D]">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          Search hostels
        </button>
      </div>
    </form>
  );
}
