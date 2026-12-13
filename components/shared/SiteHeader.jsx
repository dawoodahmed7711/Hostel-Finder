"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const links = [
  ["Home", "/"],
  ["Explore Hostels", "/explore"],
  ["Reviews", "/reviews"],
  ["Locations", "/#cities"],
  ["About Us", "/#why-choose"],
];

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 rounded-2xl border border-white/60 bg-white/55 px-3 shadow-lg shadow-emerald-950/10 backdrop-blur-2xl sm:rounded-full sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <Image
            src="/StayHub%20Hostel%20Owner%20Badge.png"
            alt="StayHub logo"
            width={48}
            height={48}
            priority
            className="h-12 w-12 rounded-full object-contain"
          />
          <span className="font-[family-name:var(--font-jakarta)] text-lg font-bold tracking-tight text-[#064E3B]">
            StayHub
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {links.map(([label, href], index) => (
            <Link
              key={label}
              href={href}
              className={`text-sm font-semibold transition-colors hover:text-[#064E3B] ${
                index === 0 ? "text-[#064E3B]" : "text-[#454744]"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <Link
            href="/login"
            className="rounded-full border border-[#C6C7C2] bg-white px-5 py-2.5 text-sm font-semibold text-[#242424] transition hover:bg-[#F1F1EC]"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-[#064E3B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B513D]"
          >
            Sign up
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="grid h-10 w-10 place-items-center rounded-full border border-[#C6C7C2] bg-white text-[#064E3B] lg:hidden"
        >
          <span className="text-xl" aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
        </button>
      </div>

      {menuOpen && (
        <nav aria-label="Mobile navigation" className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/60 bg-white/75 px-4 py-4 shadow-lg shadow-emerald-950/10 backdrop-blur-2xl lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {links.map(([label, href]) => (
              <Link
                key={label}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#454744] hover:bg-[#E9F3EC] hover:text-[#064E3B]"
              >
                {label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 border-t border-[#C6C7C2]/50 pt-3">
              <Link href="/login" onClick={() => setMenuOpen(false)} className="flex-1 rounded-full border border-[#C6C7C2] px-4 py-2.5 text-center text-sm font-semibold text-[#242424]">
                Log in
              </Link>
              <Link href="/signup" onClick={() => setMenuOpen(false)} className="flex-1 rounded-full bg-[#064E3B] px-4 py-2.5 text-center text-sm font-semibold text-white">
                Sign up
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
