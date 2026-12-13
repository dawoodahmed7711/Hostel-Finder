import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedUser, requireRegularUser } from "@/helpers/auth";
import { connectDB } from "@/lib/db";
import Booking from "@/models/bookingschema";
import Hostel from "@/models/hostelschema";
import User from "@/models/usermodel";

export default async function DashboardPage() {
  const user = await getAuthenticatedUser();
  if (!requireRegularUser(user)) redirect("/login");

  await connectDB();
  const [bookings, totalBookings, pendingBookings, savedUser] =
    await Promise.all([
      Booking.find({ user: user._id })
        .populate({
          path: "hostel",
          select: "name city address monthlyRent images",
        })
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),
      Booking.countDocuments({ user: user._id }),
      Booking.countDocuments({ user: user._id, status: "pending" }),
      User.findById(user._id).select("favoriteHostels").lean(),
    ]);

  const savedIds = savedUser?.favoriteHostels || [];
  const savedResults = savedIds.length
    ? await Hostel.find({
        _id: { $in: savedIds },
        status: "approved",
      })
        .select("name city address monthlyRent images")
        .lean()
    : [];
  const savedById = new Map(
    savedResults.map((hostel) => [hostel._id.toString(), hostel])
  );
  const savedHostels = savedIds
    .map((id) => savedById.get(id.toString()))
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-[#FBFAF6] text-slate-900">
      <header className="border-b border-emerald-950/10 bg-white">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-900 text-lg font-bold text-[#E8DFC5]">
              H
            </span>
            <span className="text-lg font-bold tracking-tight text-emerald-950">
              hostel<span className="text-emerald-700">finder</span>
            </span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/bookings"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-emerald-950 hover:bg-emerald-900/5"
            >
              My bookings
            </Link>
            <Link
              href="/"
              className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-emerald-950 hover:bg-emerald-900/5 sm:inline-block"
            >
              Explore
            </Link>
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                className="rounded-lg border border-emerald-900/15 px-3 py-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
              >
                Log out
              </button>
            </form>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <section className="overflow-hidden rounded-3xl bg-emerald-950 px-6 py-8 text-white shadow-sm sm:px-9 sm:py-10">
          <p className="text-sm font-semibold uppercase tracking-[.16em] text-[#D9CFAF]">
            Student dashboard
          </p>
          <div className="mt-3 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Welcome back, {user.name.split(" ")[0]}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-50/80 sm:text-base">
                Keep track of your booking requests and saved places, all in one spot.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex w-fit items-center rounded-xl bg-[#D9CFAF] px-5 py-3 text-sm font-bold text-emerald-950 transition hover:bg-[#E8DFC5]"
            >
              Find a place to stay <span className="ml-2" aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <section
          aria-label="Account overview"
          className="mt-6 grid gap-4 sm:grid-cols-3"
        >
          <StatCard label="Total bookings" value={totalBookings} detail="Requests you have made" />
          <StatCard label="Awaiting a reply" value={pendingBookings} detail="Pending booking requests" />
          <StatCard label="Saved hostels" value={savedHostels.length} detail="Approved places you saved" />
        </section>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.15fr_.85fr]">
          <section>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-emerald-700">Stay up to date</p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-emerald-950">
                  Recent bookings
                </h2>
              </div>
              <Link
                href="/bookings"
                className="text-sm font-bold text-emerald-800 hover:text-emerald-950"
              >
                View all <span aria-hidden="true">→</span>
              </Link>
            </div>

            {bookings.length ? (
              <div className="mt-5 space-y-3">
                {bookings.map((booking) => (
                  <BookingCard key={booking._id.toString()} booking={booking} />
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-dashed border-emerald-950/15 bg-white p-7">
                <h3 className="font-bold text-emerald-950">No booking requests yet</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  When you request a stay, you can follow its status here.
                </p>
                <Link
                  href="/"
                  className="mt-4 inline-flex rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
                >
                  Browse hostels
                </Link>
              </div>
            )}
          </section>

          <section id="saved">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-emerald-700">Your shortlist</p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-emerald-950">
                  Saved hostels
                </h2>
              </div>
              <Link href="/" className="text-sm font-bold text-emerald-800 hover:text-emerald-950">
                Explore <span aria-hidden="true">→</span>
              </Link>
            </div>

            {savedHostels.length ? (
              <div className="mt-5 space-y-3">
                {savedHostels.slice(0, 3).map((hostel) => (
                  <SavedHostelCard key={hostel._id.toString()} hostel={hostel} />
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-dashed border-emerald-950/15 bg-white p-7">
                <h3 className="font-bold text-emerald-950">Your saved list is empty</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Save hostels you like while browsing and they’ll show up here.
                </p>
                <Link
                  href="/"
                  className="mt-4 inline-flex rounded-lg border border-emerald-900/20 px-4 py-2.5 text-sm font-bold text-emerald-900 hover:bg-emerald-50"
                >
                  Explore approved hostels
                </Link>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value, detail }) {
  return (
    <article className="rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold text-slate-600">{label}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-emerald-950">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{detail}</p>
    </article>
  );
}

function BookingCard({ booking }) {
  const hostel = booking.hostel;
  const statusStyles = {
    pending: "bg-amber-100 text-amber-800",
    confirmed: "bg-emerald-100 text-emerald-800",
    rejected: "bg-red-100 text-red-700",
    cancelled: "bg-slate-100 text-slate-700",
  };

  return (
    <article className="flex gap-4 rounded-2xl border border-emerald-950/10 bg-white p-4 shadow-sm">
      <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#E8DFC5] sm:h-24 sm:w-32">
        <Image
          src={hostel?.images?.[0] || "/hostel-fallback.svg"}
          alt={hostel?.name || "Hostel"}
          fill
          unoptimized
          sizes="128px"
          className="object-cover"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h3 className="truncate font-bold text-emerald-950">
            {hostel?.name || "Hostel listing no longer available"}
          </h3>
          {hostel && (
            <p className="mt-1 truncate text-sm text-slate-600">
              {hostel.city} · PKR {Number(hostel.monthlyRent).toLocaleString("en-PK")}/month
            </p>
          )}
          <p className="mt-1 text-xs text-slate-500">
            Requested {new Date(booking.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="flex items-center gap-3 sm:flex-col sm:items-end">
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
              statusStyles[booking.status] || "bg-slate-100 text-slate-700"
            }`}
          >
            {booking.status}
          </span>
          {hostel && (
            <Link
              href={`/hostels/${hostel._id}`}
              className="text-xs font-bold text-emerald-800 hover:text-emerald-950"
            >
              View stay
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

function SavedHostelCard({ hostel }) {
  return (
    <article className="flex gap-4 rounded-2xl border border-emerald-950/10 bg-white p-4 shadow-sm">
      <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#E8DFC5]">
        <Image
          src={hostel.images?.[0] || "/hostel-fallback.svg"}
          alt={hostel.name}
          fill
          unoptimized
          sizes="96px"
          className="object-cover"
        />
      </div>
      <div className="min-w-0 flex-1 self-center">
        <h3 className="truncate font-bold text-emerald-950">{hostel.name}</h3>
        <p className="mt-1 truncate text-sm text-slate-600">{hostel.city}</p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="text-sm font-bold text-emerald-800">
            PKR {Number(hostel.monthlyRent).toLocaleString("en-PK")}<span className="font-normal text-slate-500"> / month</span>
          </span>
          <Link
            href={`/hostels/${hostel._id}`}
            className="shrink-0 text-xs font-bold text-emerald-800 hover:text-emerald-950"
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
