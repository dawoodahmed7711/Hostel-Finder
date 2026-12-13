"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import SiteHeader from "@/components/shared/SiteHeader";

export default function HostelDetail({ id }) {
  const [hostel, setHostel] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [favorite, setFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");

  const loadHostel = useCallback(async () => {
    try {
      const response = await fetch(`/api/hostels/${id}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to load this hostel.");
      setHostel(result.hostel);
      try {
        const favoritesResponse = await fetch("/api/user/favorites", {
          cache: "no-store",
        });
        if (favoritesResponse.ok) {
          const favoritesResult = await favoritesResponse.json();
          setFavorite(favoritesResult.favoriteIds.includes(id));
        }
      } catch {
        setNotice("Saved hostels are temporarily unavailable.");
      }
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const timer = window.setTimeout(loadHostel, 0);
    return () => window.clearTimeout(timer);
  }, [loadHostel]);

  async function toggleFavorite() {
    setNotice("");
    try {
      const response = await fetch("/api/user/favorites", {
        method: favorite ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostelId: id }),
      });
      const result = await response.json();
      if (response.status === 401) {
        setNotice("Sign in with a verified user account to save hostels.");
        return;
      }
      if (!response.ok) throw new Error(result.message || "Unable to update saved hostels.");
      setFavorite(!favorite);
    } catch (favoriteError) {
      setNotice(favoriteError.message);
    }
  }

  async function requestBooking() {
    setBookingSubmitting(true);
    setNotice("");
    setBookingMessage("");
    try {
      const response = await fetch("/api/user/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostelId: id }),
      });
      const result = await response.json();
      if (response.status === 401) {
        setNotice("Sign in with a verified user account to request a booking.");
        return;
      }
      if (!response.ok) throw new Error(result.message || "Unable to request this booking.");
      setBookingMessage("Request sent. The hostel owner will review it shortly.");
    } catch (bookingError) {
      setNotice(bookingError.message);
    } finally {
      setBookingSubmitting(false);
    }
  }

  const images = hostel?.images?.length ? hostel.images : ["/hostel-fallback.svg"];

  return (
    <div className="min-h-screen bg-[#FBFAF6]">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/" className="text-sm font-semibold text-emerald-800 hover:text-emerald-950">
          ← Back to hostels
        </Link>
        {loading ? (
          <div className="mt-6 grid animate-pulse gap-6 lg:grid-cols-[1.4fr_.8fr]">
            <div className="h-[420px] rounded-2xl bg-emerald-950/5" />
            <div className="h-80 rounded-2xl bg-emerald-950/5" />
          </div>
        ) : error ? (
          <div role="alert" className="mt-8 rounded-2xl bg-white p-8 text-center">
            <h1 className="text-xl font-bold text-emerald-950">Hostel unavailable</h1>
            <p className="mt-2 text-sm text-slate-600">{error}</p>
            <Link href="/" className="mt-4 inline-block font-semibold text-emerald-800">Browse approved hostels</Link>
          </div>
        ) : hostel ? (
          <>
            <div className="mt-5 grid gap-3 lg:grid-cols-[1.6fr_.7fr]">
              <div className="relative min-h-[300px] overflow-hidden rounded-2xl bg-[#E8DFC5] sm:min-h-[440px]">
                <Image
                  src={images[selectedImage]}
                  alt={hostel.name}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 65vw"
                  className="object-cover"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
                {images.slice(0, 2).map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    onClick={() => setSelectedImage(index)}
                    className={`relative min-h-[145px] overflow-hidden rounded-2xl bg-[#E8DFC5] lg:min-h-0 ${
                      selectedImage === index ? "ring-2 ring-emerald-800 ring-offset-2" : ""
                    }`}
                    aria-label={`View hostel image ${index + 1}`}
                  >
                    <Image
                      src={image}
                      alt=""
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 50vw, 30vw"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {notice && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                {notice} <Link href={`/login?next=/hostels/${id}`} className="font-bold underline">Log in</Link>
              </div>
            )}
            {bookingMessage && (
              <div role="status" className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                <span>{bookingMessage}</span>
                <Link href="/bookings" className="font-bold underline">View your bookings</Link>
              </div>
            )}

            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
              <article>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                      Approved listing
                    </span>
                    <h1 className="mt-3 text-3xl font-bold tracking-tight text-emerald-950 sm:text-4xl">{hostel.name}</h1>
                    <p className="mt-2 text-slate-600">{hostel.address}, {hostel.city}</p>
                  </div>
                  <button
                    type="button"
                    onClick={toggleFavorite}
                    className={`rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                      favorite
                        ? "border-emerald-800 bg-emerald-800 text-white"
                        : "border-emerald-900/20 bg-white text-emerald-900 hover:bg-emerald-50"
                    }`}
                  >
                    {favorite ? "♥ Saved" : "♡ Save hostel"}
                  </button>
                </div>

                <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <InfoTile label="Monthly rent" value={`PKR ${Number(hostel.monthlyRent).toLocaleString("en-PK")}`} />
                  <InfoTile label="Rooms available" value={hostel.availableRooms} />
                  <InfoTile label="Room type" value={hostel.roomType || "Not specified"} />
                  <InfoTile label="Availability" value={hostel.isAvailable && hostel.availableRooms > 0 ? "Available" : "Currently full"} />
                </div>

                <section className="mt-8">
                  <h2 className="text-xl font-bold text-emerald-950">About this hostel</h2>
                  <p className="mt-3 whitespace-pre-line leading-7 text-slate-600">{hostel.description}</p>
                </section>

                <section className="mt-8">
                  <h2 className="text-xl font-bold text-emerald-950">Facilities</h2>
                  {hostel.facilities?.length ? (
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                      {hostel.facilities.map((facility) => (
                        <li key={facility} className="flex items-center gap-3 rounded-xl bg-white p-3 text-sm text-slate-700">
                          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#E8DFC5] text-emerald-900">✓</span>
                          {facility}
                        </li>
                      ))}
                    </ul>
                  ) : <p className="mt-3 text-sm text-slate-600">No facilities listed.</p>}
                </section>
              </article>

              <aside className="h-fit rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Monthly rent</p>
                <p className="mt-1 text-3xl font-bold text-emerald-950">PKR {Number(hostel.monthlyRent).toLocaleString("en-PK")}<span className="text-sm font-normal text-slate-500"> / month</span></p>
                <div className="my-5 border-t border-slate-100" />
                <p className="text-sm font-semibold text-slate-800">Listed by {hostel.owner?.name || "Hostel owner"}</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">Send a booking request to the owner. Your request will remain pending until it is reviewed.</p>
                <button
                  type="button"
                  onClick={requestBooking}
                  disabled={bookingSubmitting || !hostel.isAvailable || hostel.availableRooms < 1}
                  className="mt-5 block w-full rounded-xl bg-emerald-800 px-4 py-3 text-center text-sm font-bold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {bookingSubmitting
                    ? "Sending request…"
                    : hostel.isAvailable && hostel.availableRooms > 0
                      ? "Request a booking"
                      : "Currently unavailable"}
                </button>
                <Link href="/bookings" className="mt-3 block text-center text-sm font-semibold text-emerald-800 hover:text-emerald-950">
                  View booking history
                </Link>
              </aside>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}

function InfoTile({ label, value }) {
  return (
    <div className="rounded-xl border border-emerald-950/10 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 font-bold text-emerald-950">{value}</p>
    </div>
  );
}
