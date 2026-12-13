"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

const emptyForm = {
  name: "",
  description: "",
  address: "",
  city: "",
  monthlyRent: "",
  roomType: "",
  availableRooms: "",
  facilities: "",
  images: "",
  isAvailable: true,
};

const fieldClass =
  "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10";

export default function OwnerDashboard() {
  const router = useRouter();
  const [hostels, setHostels] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [bookingActionId, setBookingActionId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [hostelResponse, bookingResponse] = await Promise.all([
        fetch("/api/owner/hostels", { cache: "no-store" }),
        fetch("/api/owner/bookings", { cache: "no-store" }),
      ]);
      if (hostelResponse.status === 403 || bookingResponse.status === 403) {
        router.replace("/login");
        return;
      }
      if (!hostelResponse.ok || !bookingResponse.ok) {
        throw new Error("Unable to load your dashboard data.");
      }
      const [hostelData, bookingData] = await Promise.all([
        hostelResponse.json(),
        bookingResponse.json(),
      ]);
      setHostels(hostelData.hostels);
      setBookings(bookingData.bookings);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadData();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  function updateField(event) {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function startEditing(hostel) {
    setEditingId(hostel._id);
    setForm({
      name: hostel.name,
      description: hostel.description || "",
      address: hostel.address,
      city: hostel.city,
      monthlyRent: String(hostel.monthlyRent),
      roomType: hostel.roomType || "",
      availableRooms: String(hostel.availableRooms),
      facilities: (hostel.facilities || []).join(", "),
      images: (hostel.images || []).join("\n"),
      isAvailable: hostel.isAvailable,
    });
    setNotice("");
    setError("");
    document.getElementById("listing-form")?.scrollIntoView({ behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function submitListing(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    const payload = {
      name: form.name,
      description: form.description,
      address: form.address,
      city: form.city,
      monthlyRent: Number(form.monthlyRent),
      roomType: form.roomType,
      availableRooms: Number(form.availableRooms),
      facilities: form.facilities
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      images: form.images
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean),
      isAvailable: form.isAvailable,
    };

    try {
      const response = await fetch(
        editingId ? `/api/owner/hostels/${editingId}` : "/api/owner/hostels",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to save listing.");

      setNotice(editingId ? "Listing updated and submitted for review." : "Listing submitted for approval.");
      resetForm();
      await loadData();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteListing(id) {
    if (!window.confirm("Delete this hostel listing? This cannot be undone.")) return;
    setError("");
    try {
      const response = await fetch(`/api/owner/hostels/${id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to delete listing.");
      setNotice("Hostel listing deleted.");
      await loadData();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  async function updateBooking(id, status) {
    setError("");
    setNotice("");
    setBookingActionId(id);
    try {
      const response = await fetch("/api/owner/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Unable to update booking.");
      setNotice(`Booking ${status}.`);
      await loadData();
    } catch (bookingError) {
      setError(bookingError.message);
    } finally {
      setBookingActionId(null);
    }
  }

  async function setAvailability(hostel, isAvailable) {
    setError("");
    try {
      const response = await fetch(`/api/owner/hostels/${hostel._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: hostel.name,
          description: hostel.description,
          address: hostel.address,
          city: hostel.city,
          monthlyRent: hostel.monthlyRent,
          roomType: hostel.roomType || "",
          availableRooms: hostel.availableRooms,
          facilities: hostel.facilities || [],
          images: hostel.images || [],
          isAvailable,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to update availability.");
      setNotice(`Listing marked ${isAvailable ? "available" : "unavailable"}.`);
      await loadData();
    } catch (availabilityError) {
      setError(availabilityError.message);
    }
  }

  const pendingBookings = bookings.filter((booking) => booking.status === "pending").length;

  return (
    <main className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">
      <section className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Owner dashboard</p>
          <h1 className="mt-1 text-2xl font-bold text-emerald-950">Your properties</h1>
          <p className="mt-1 text-sm text-slate-600">Manage hostel listings and booking requests.</p>
        </div>
        <a
          href="#listing-form"
          className="inline-flex w-fit items-center rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-900"
        >
          + Add a hostel
        </a>
      </section>

      {error && <Notice message={error} variant="error" />}
      {notice && <Notice message={notice} />}

      <section className="mb-6 grid gap-4 sm:grid-cols-3">
        <SummaryCard label="Your listings" value={loading ? "—" : hostels.length} />
        <SummaryCard label="Pending approval" value={loading ? "—" : hostels.filter((hostel) => hostel.status === "pending").length} />
        <SummaryCard label="New booking requests" value={loading ? "—" : pendingBookings} />
      </section>

      <section id="listings" className="scroll-mt-28">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-emerald-950">My hostel listings</h2>
          {loading && <span className="text-sm text-slate-500">Loading…</span>}
        </div>
        {hostels.length === 0 && !loading ? (
          <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white/70 p-8 text-center">
            <p className="font-semibold text-emerald-950">No listings yet</p>
            <p className="mt-1 text-sm text-slate-600">Create your first hostel listing to get started.</p>
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {hostels.map((hostel) => (
              <article key={hostel._id} className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
                {hostel.images?.[0] && (
                  <Image
                    src={hostel.images[0]}
                    alt={hostel.name}
                    width={1200}
                    height={600}
                    unoptimized
                    className="h-48 w-full object-cover"
                  />
                )}
                <div className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-emerald-950">{hostel.name}</h3>
                      <p className="mt-1 text-sm text-slate-500">{hostel.address}, {hostel.city}</p>
                    </div>
                    <StatusBadge status={hostel.status} />
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm text-slate-600">{hostel.description}</p>
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                    <span><b className="text-emerald-900">PKR {Number(hostel.monthlyRent).toLocaleString("en-PK")}</b> / month</span>
                    <span className="text-slate-600">{hostel.availableRooms} rooms available</span>
                    <span className={hostel.isAvailable ? "text-emerald-700" : "text-amber-700"}>
                      {hostel.isAvailable ? "Available" : "Unavailable"}
                    </span>
                  </div>
                  {!!hostel.facilities?.length && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {hostel.facilities.map((facility) => (
                        <span key={facility} className="rounded-full bg-[#F4F0E6] px-2.5 py-1 text-xs text-slate-700">{facility}</span>
                      ))}
                    </div>
                  )}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <label className="flex items-center gap-2 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={hostel.isAvailable}
                        onChange={(event) => setAvailability(hostel, event.target.checked)}
                        className="h-4 w-4 accent-emerald-700"
                      />
                      Accepting residents
                    </label>
                    <div className="flex gap-2">
                      <button onClick={() => startEditing(hostel)} className="rounded-lg border border-emerald-800/15 px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50">Edit</button>
                      <button onClick={() => deleteListing(hostel._id)} className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50">Delete</button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="listing-form" className="mt-8 scroll-mt-24 rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-emerald-950">{editingId ? "Edit hostel listing" : "Add a hostel listing"}</h2>
          <p className="mt-1 text-sm text-slate-500">New and updated listings are sent for admin approval.</p>
        </div>
        <form onSubmit={submitListing} className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Hostel name
            <input name="name" required maxLength={150} value={form.name} onChange={updateField} className={fieldClass} />
          </label>
          <label className="text-sm font-medium text-slate-700">
            City
            <input name="city" required value={form.city} onChange={updateField} className={fieldClass} />
          </label>
          <label className="text-sm font-medium text-slate-700 md:col-span-2">
            Street address
            <input name="address" required value={form.address} onChange={updateField} className={fieldClass} />
          </label>
          <label className="text-sm font-medium text-slate-700 md:col-span-2">
            Description
            <textarea name="description" required maxLength={3000} rows={4} value={form.description} onChange={updateField} className={fieldClass} />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Monthly rent (PKR)
            <input name="monthlyRent" type="number" min="0" step="0.01" required value={form.monthlyRent} onChange={updateField} className={fieldClass} />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Available rooms
            <input name="availableRooms" type="number" min="0" step="1" required value={form.availableRooms} onChange={updateField} className={fieldClass} />
          </label>
          <label className="text-sm font-medium text-slate-700 md:col-span-2">
            Room type
            <input name="roomType" maxLength={120} placeholder="e.g. Single, double sharing, or private room" value={form.roomType} onChange={updateField} className={fieldClass} />
          </label>
          <label className="text-sm font-medium text-slate-700 md:col-span-2">
            Facilities <span className="font-normal text-slate-400">(comma-separated)</span>
            <input name="facilities" placeholder="Wi-Fi, Laundry, Parking" value={form.facilities} onChange={updateField} className={fieldClass} />
          </label>
          <label className="text-sm font-medium text-slate-700 md:col-span-2">
            Hostel image URLs <span className="font-normal text-slate-400">(one http(s) URL per line)</span>
            <textarea name="images" rows={3} placeholder="https://example.com/hostel.jpg" value={form.images} onChange={updateField} className={fieldClass} />
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700 md:col-span-2">
            <input type="checkbox" name="isAvailable" checked={form.isAvailable} onChange={updateField} className="h-4 w-4 accent-emerald-700" />
            This hostel is currently accepting residents
          </label>
          <div className="flex flex-wrap gap-2 md:col-span-2">
            <button disabled={saving} className="rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60">
              {saving ? "Saving…" : editingId ? "Save changes" : "Submit for approval"}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section id="bookings" className="mt-8 scroll-mt-24 overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
        <div className="border-b border-emerald-900/10 px-5 py-4">
          <h2 className="font-bold text-emerald-950">Booking requests</h2>
          <p className="mt-1 text-sm text-slate-500">Review requests for hostels you own.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-[#F4F0E6] text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-5 py-3">Resident</th>
                <th className="px-5 py-3">Hostel</th>
                <th className="px-5 py-3">Requested</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((booking) => (
                <tr key={booking._id}>
                  <td className="px-5 py-4 font-medium text-slate-900">
                    {booking.user?.name || "Resident"}
                    <span className="block text-xs font-normal text-slate-500">{booking.user?.email}</span>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{booking.hostel?.name || "Hostel"} · {booking.hostel?.city}</td>
                  <td className="px-5 py-4 text-slate-600">{new Date(booking.createdAt).toLocaleDateString()}</td>
                  <td className="px-5 py-4"><StatusBadge status={booking.status} /></td>
                  <td className="px-5 py-4 text-right">
                    {booking.status === "pending" ? (
                      <span className="inline-flex gap-2">
                        <button type="button" disabled={Boolean(bookingActionId)} onClick={() => updateBooking(booking._id, "confirmed")} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50">
                          {bookingActionId === booking._id ? "Saving…" : "Accept"}
                        </button>
                        <button type="button" disabled={Boolean(bookingActionId)} onClick={() => updateBooking(booking._id, "rejected")} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50">Reject</button>
                      </span>
                    ) : <span className="text-xs text-slate-400">No action</span>}
                  </td>
                </tr>
              ))}
              {!loading && bookings.length === 0 && (
                <tr><td colSpan="5" className="px-5 py-10 text-center text-slate-500">No booking requests yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function SummaryCard({ label, value }) {
  return (
    <article className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-emerald-950">{value}</p>
    </article>
  );
}

function StatusBadge({ status }) {
  const styles = {
    approved: "bg-emerald-100 text-emerald-800",
    confirmed: "bg-emerald-100 text-emerald-800",
    pending: "bg-amber-100 text-amber-800",
    rejected: "bg-red-100 text-red-700",
    cancelled: "bg-slate-100 text-slate-600",
  };
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] || "bg-slate-100 text-slate-700"}`}>
      {status}
    </span>
  );
}

function Notice({ message, variant = "success" }) {
  return (
    <div className={`mb-4 rounded-lg border px-4 py-3 text-sm ${
      variant === "error"
        ? "border-red-200 bg-red-50 text-red-700"
        : "border-emerald-200 bg-emerald-50 text-emerald-800"
    }`}>
      {message}
    </div>
  );
}
