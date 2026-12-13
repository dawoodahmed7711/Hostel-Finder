"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import SiteHeader from "@/components/shared/SiteHeader";

export default function BookingHistory() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/user/bookings", { cache: "no-store" });
        const result = await response.json();
        if (response.status === 401) {
          setAuthRequired(true);
          return;
        }
        if (!response.ok) throw new Error(result.message || "Unable to load booking history.");
        setBookings(result.bookings);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#FBFAF6]">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <Link href="/" className="text-sm font-semibold text-emerald-800 hover:text-emerald-950">
          ← Explore hostels
        </Link>
        <div className="mt-5">
          <p className="text-sm font-semibold text-emerald-700">Your account</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-emerald-950">Booking history</h1>
          <p className="mt-2 text-sm text-slate-600">Track the status of booking requests you have sent.</p>
        </div>

        {loading ? (
          <div className="mt-7 space-y-4">
            {[0, 1].map((item) => <div key={item} className="h-36 animate-pulse rounded-2xl bg-emerald-950/5" />)}
          </div>
        ) : authRequired ? (
          <section className="mt-7 rounded-2xl border border-emerald-950/10 bg-white p-8 text-center">
            <h2 className="text-xl font-bold text-emerald-950">Sign in to see your bookings</h2>
            <p className="mt-2 text-sm text-slate-600">Booking history is available to verified user accounts.</p>
            <Link href="/login?next=/bookings" className="mt-5 inline-block rounded-lg bg-emerald-800 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900">
              Log in
            </Link>
          </section>
        ) : error ? (
          <p role="alert" className="mt-7 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>
        ) : bookings.length === 0 ? (
          <section className="mt-7 rounded-2xl border border-dashed border-emerald-950/15 bg-white p-10 text-center">
            <h2 className="text-lg font-bold text-emerald-950">No booking requests yet</h2>
            <p className="mt-2 text-sm text-slate-600">When you request a stay, you’ll see its status here.</p>
            <Link href="/" className="mt-5 inline-block rounded-lg bg-emerald-800 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900">
              Browse hostels
            </Link>
          </section>
        ) : (
          <div className="mt-7 space-y-4">
            {bookings.map((booking) => (
              <article key={booking._id} className="flex flex-col overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-sm sm:flex-row">
                <div className="relative h-48 bg-[#E8DFC5] sm:h-auto sm:w-56 sm:shrink-0">
                  <Image
                    src={booking.hostel?.images?.[0] || "/hostel-fallback.svg"}
                    alt={booking.hostel?.name || "Hostel"}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 224px"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-lg font-bold text-emerald-950">
                      {booking.hostel?.name || "Hostel listing no longer available"}
                    </h2>
                    {booking.hostel && (
                      <p className="mt-1 text-sm text-slate-600">{booking.hostel.address}, {booking.hostel.city}</p>
                    )}
                    <p className="mt-3 text-sm text-slate-500">
                      Requested {new Date(booking.createdAt).toLocaleDateString()}
                    </p>
                    {booking.hostel?.monthlyRent != null && (
                      <p className="mt-1 text-sm font-semibold text-emerald-800">
                        PKR {Number(booking.hostel.monthlyRent).toLocaleString("en-PK")} monthly
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                    <BookingStatus status={booking.status} />
                    {booking.hostel && (
                      <Link href={`/hostels/${booking.hostel._id}`} className="text-sm font-semibold text-emerald-800 hover:text-emerald-950">
                        View hostel
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function BookingStatus({ status }) {
  const classes = {
    pending: "bg-amber-100 text-amber-800",
    confirmed: "bg-emerald-100 text-emerald-800",
    rejected: "bg-red-100 text-red-700",
    cancelled: "bg-slate-100 text-slate-700",
  };
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${classes[status] || "bg-slate-100 text-slate-700"}`}>
      {status}
    </span>
  );
}
