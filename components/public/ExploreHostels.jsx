"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/shared/SiteHeader";
import HostelCard from "@/components/public/HostelCard";

const facilities = [
  "Wi-Fi",
  "Air Conditioning",
  "Attached Bathroom",
  "Mess / Food",
  "Laundry",
  "Parking",
  "Security",
  "CCTV Cameras",
  "Electricity Backup",
  "Study Room",
];

const emptyFilters = {
  q: "",
  city: "",
  location: "",
  minPrice: "",
  maxPrice: "",
  facilities: [],
};

export default function ExploreHostels({ initialFilters = emptyFilters }) {
  const [hostels, setHostels] = useState([]);
  const [filters, setFilters] = useState(() => ({
    ...emptyFilters,
    ...initialFilters,
    facilities: initialFilters.facilities || [],
  }));
  const [appliedFilters, setAppliedFilters] = useState(() => ({
    ...emptyFilters,
    ...initialFilters,
    facilities: initialFilters.facilities || [],
  }));
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const loadHostels = useCallback(async (activeFilters) => {
    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    for (const key of ["q", "city", "location", "minPrice", "maxPrice"]) {
      if (activeFilters[key]) params.set(key, activeFilters[key]);
    }
    activeFilters.facilities.forEach((facility) => params.append("facility", facility));

    try {
      const response = await fetch(`/api/hostels?${params.toString()}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to load approved hostels.");
      setHostels(result.hostels);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => loadHostels(appliedFilters), 0);
    fetch("/api/user/favorites", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return;
        const result = await response.json();
        setFavoriteIds(result.favoriteIds);
      })
      .catch(() => setNotice("Saved hostels are temporarily unavailable."));
    return () => window.clearTimeout(timer);
  }, [appliedFilters, loadHostels]);

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function toggleFacility(facility) {
    setFilters((current) => ({
      ...current,
      facilities: current.facilities.includes(facility)
        ? current.facilities.filter((item) => item !== facility)
        : [...current.facilities, facility],
    }));
  }

  function applyFilters(event) {
    event.preventDefault();
    setAppliedFilters({ ...filters, facilities: [...filters.facilities] });
    setFilterOpen(false);
  }

  function clearFilters() {
    setFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
    setNotice("");
    setFilterOpen(false);
  }

  async function toggleFavorite(hostel) {
    setNotice("");
    const isSaved = favoriteIds.includes(hostel._id);
    try {
      const response = await fetch("/api/user/favorites", {
        method: isSaved ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostelId: hostel._id }),
      });
      const result = await response.json();
      if (response.status === 401) {
        setNotice("Sign in with a verified student account to save hostels.");
        return;
      }
      if (!response.ok) throw new Error(result.message || "Unable to update saved hostels.");
      setFavoriteIds((current) => isSaved
        ? current.filter((id) => id !== hostel._id)
        : [...current, hostel._id]);
    } catch (favoriteError) {
      setNotice(favoriteError.message);
    }
  }

  const filterPanel = (
    <FilterPanel
      filters={filters}
      updateFilter={updateFilter}
      toggleFacility={toggleFacility}
      onApply={applyFilters}
      onClear={clearFilters}
      onClose={() => setFilterOpen(false)}
    />
  );

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#242424]">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-[#064E3B]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_10%,rgba(233,221,200,.22),transparent_30%),linear-gradient(125deg,#064E3B,#043426)]" />
          <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#E9DDC8] hover:text-white">
              <span aria-hidden="true">←</span> Home
            </Link>
            <div className="mt-7 max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[.18em] text-[#E9DDC8]">A better place to begin</p>
              <h1 className="mt-3 font-[family-name:var(--font-jakarta)] text-4xl font-bold tracking-tight text-white sm:text-5xl">
                Explore Hostels
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-white/80 sm:text-lg">
                Find the right accommodation according to your location, budget and preferences.
              </p>
            </div>
            <form
              onSubmit={applyFilters}
              className="mt-8 flex max-w-3xl flex-col gap-3 rounded-2xl bg-white p-3 shadow-xl sm:flex-row sm:p-2"
            >
              <label className="flex-1 px-3 py-2">
                <span className="sr-only">Search hostels</span>
                <input
                  value={filters.q}
                  onChange={(event) => updateFilter("q", event.target.value)}
                  placeholder="Search hostel name, city or area"
                  className="w-full border-0 bg-transparent text-sm outline-none placeholder:text-[#767774] focus:ring-0"
                />
              </label>
              <button className="rounded-full bg-[#064E3B] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0B513D]">
                Search
              </button>
            </form>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#064E3B]">Find your student home</p>
              <h2 className="mt-1 font-[family-name:var(--font-jakarta)] text-2xl font-bold text-[#242424] sm:text-3xl">
                Approved hostels
              </h2>
              <p className="mt-2 text-sm text-[#454744]">
                {loading ? "Finding available listings…" : `${hostels.length} available ${hostels.length === 1 ? "hostel" : "hostels"}`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#C6C7C2] bg-white px-4 py-2.5 text-sm font-bold text-[#064E3B] shadow-sm lg:hidden"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                <path d="M3 4a1 1 0 0 1 1-1h12a1 1 0 0 1 .8 1.6L12 11v4a1 1 0 0 1-.55.9l-3 1.5A1 1 0 0 1 7 16.5v-5.3L3.2 4.6A1 1 0 0 1 3 4Z" />
              </svg>
              Filters
              {appliedFilters.facilities.length > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#064E3B] px-1 text-[10px] text-white">
                  {appliedFilters.facilities.length}
                </span>
              )}
            </button>
          </div>

          {notice && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <span>{notice}</span>
              <Link href="/login" className="font-bold underline">Log in</Link>
            </div>
          )}

          <div className="mt-7 grid items-start gap-7 lg:grid-cols-[270px_1fr]">
            <aside className="sticky top-24 hidden rounded-2xl border border-[#C6C7C2]/60 bg-white p-5 shadow-sm lg:block">
              {filterPanel}
            </aside>

            <div>
              {error ? (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>
              ) : loading ? (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {[0, 1, 2].map((item) => <div key={item} className="h-[430px] animate-pulse rounded-2xl bg-white" />)}
                </div>
              ) : hostels.length ? (
                <motion.div
                  initial={reduceMotion ? false : "hidden"}
                  animate="visible"
                  variants={{
                    hidden: {},
                    visible: { transition: { staggerChildren: 0.06 } },
                  }}
                  className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
                >
                  {hostels.map((hostel, index) => (
                    <motion.div
                      key={hostel._id}
                      variants={reduceMotion ? undefined : {
                        hidden: { opacity: 0, y: 16 },
                        visible: { opacity: 1, y: 0 },
                      }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                    >
                      <HostelCard
                        hostel={hostel}
                        imageLoading={index === 0 ? "eager" : "lazy"}
                        isFavorite={favoriteIds.includes(hostel._id)}
                        onToggleFavorite={toggleFavorite}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#064E3B]/20 bg-white p-10 text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#E9F3EC] text-2xl text-[#064E3B]" aria-hidden="true">⌕</span>
                  <h3 className="mt-4 font-[family-name:var(--font-jakarta)] text-xl font-bold text-[#242424]">
                    No available hostels found
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#454744]">
                    Try changing your budget or removing some filters. Only available, admin-approved listings are shown here.
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 rounded-full bg-[#064E3B] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0B513D]"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <AnimatePresence>
          {filterOpen && (
            <motion.div
              className="fixed inset-0 z-50 bg-[#002117]/45 p-3 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFilterOpen(false)}
              role="presentation"
            >
              <motion.aside
                role="dialog"
                aria-modal="true"
                aria-label="Filter hostels"
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 18 }}
                transition={{ duration: 0.2 }}
                className="ml-auto flex h-full w-full max-w-md flex-col overflow-y-auto rounded-2xl bg-white p-5 shadow-xl"
                onClick={(event) => event.stopPropagation()}
              >
                {filterPanel}
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function FilterPanel({ filters, updateFilter, toggleFacility, onApply, onClear, onClose }) {
  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-[family-name:var(--font-jakarta)] text-lg font-bold text-[#242424]">Filters</h2>
          <p className="mt-1 text-xs text-[#767774]">Narrow down your search</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close filters" className="grid h-9 w-9 place-items-center rounded-full bg-[#F1F1EC] text-lg text-[#064E3B] lg:hidden">
          ×
        </button>
      </div>
      <form onSubmit={onApply} className="mt-5">
        <div className="flex items-center justify-between border-b border-[#C6C7C2]/50 pb-3">
          <span className="text-sm font-semibold text-[#454744]">Your preferences</span>
          <button type="button" onClick={onClear} className="text-xs font-bold text-[#064E3B] hover:underline">
            Clear all
          </button>
        </div>

        <fieldset className="mt-5">
          <legend className="text-sm font-bold text-[#242424]">Budget per month (PKR)</legend>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="text-xs font-medium text-[#454744]">
              Minimum
              <input
                type="number"
                min="0"
                value={filters.minPrice}
                onChange={(event) => updateFilter("minPrice", event.target.value)}
                placeholder="No min"
                className="mt-1.5 w-full rounded-lg border border-[#C6C7C2] bg-[#F5F5F0] px-3 py-2.5 text-sm outline-none focus:border-[#064E3B]"
              />
            </label>
            <label className="text-xs font-medium text-[#454744]">
              Maximum
              <input
                type="number"
                min="0"
                value={filters.maxPrice}
                onChange={(event) => updateFilter("maxPrice", event.target.value)}
                placeholder="No max"
                className="mt-1.5 w-full rounded-lg border border-[#C6C7C2] bg-[#F5F5F0] px-3 py-2.5 text-sm outline-none focus:border-[#064E3B]"
              />
            </label>
          </div>
        </fieldset>

        <div className="mt-5 grid gap-3">
          <label className="text-sm font-bold text-[#242424]">
            City
            <input
              value={filters.city}
              onChange={(event) => updateFilter("city", event.target.value)}
              placeholder="Any city"
              className="mt-1.5 w-full rounded-lg border border-[#C6C7C2] bg-[#F5F5F0] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#064E3B]"
            />
          </label>
          <label className="text-sm font-bold text-[#242424]">
            Location / area
            <input
              value={filters.location}
              onChange={(event) => updateFilter("location", event.target.value)}
              placeholder="Neighborhood or street"
              className="mt-1.5 w-full rounded-lg border border-[#C6C7C2] bg-[#F5F5F0] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#064E3B]"
            />
          </label>
        </div>

        <fieldset className="mt-5">
          <legend className="text-sm font-bold text-[#242424]">Facilities</legend>
          <div className="mt-3 grid grid-cols-1 gap-2.5">
            {facilities.map((facility) => (
              <label key={facility} className="flex cursor-pointer items-center gap-2.5 text-sm text-[#454744]">
                <input
                  type="checkbox"
                  checked={filters.facilities.includes(facility)}
                  onChange={() => toggleFacility(facility)}
                  className="h-4 w-4 rounded border-[#C6C7C2] accent-[#064E3B]"
                />
                {facility}
              </label>
            ))}
          </div>
        </fieldset>

        <button className="mt-6 w-full rounded-full bg-[#064E3B] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#0B513D]">
          Apply filters
        </button>
      </form>
    </>
  );
}
