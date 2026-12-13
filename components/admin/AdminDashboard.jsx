"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const cards = [
  ["totalUsers", "Total users", "users"],
  ["totalHostelOwners", "Hostel owners", "owners"],
  ["totalHostels", "Total hostels", "hostel"],
  ["pendingHostelApprovals", "Pending approvals", "approvals"],
  ["totalBookings", "Total bookings", "bookings"],
  ["pendingReviewApprovals", "Reviews to approve", "reviews"],
];

const cardIcons = {
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  owners: <><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" /><path d="M9 9h.01M15 9h.01" /></>,
  hostel: <><path d="M3 21h18M5 21V7l7-4 7 4v14" /><path d="M9 21v-6h6v6M9 9h.01M15 9h.01" /></>,
  approvals: <><path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z" /><path d="m9 12 2 2 4-4" /></>,
  bookings: <><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M8 3v4m8-4v4M4 10h16m-11 5h.01m3.99 0h.01m3.99 0h.01" /></>,
  reviews: <><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" /></>,
};

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reviewActionId, setReviewActionId] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const responses = await Promise.all([
        fetch("/api/admin/dashboard", { cache: "no-store" }),
        fetch("/api/admin/users", { cache: "no-store" }),
        fetch("/api/admin/hostels", { cache: "no-store" }),
        fetch("/api/admin/reviews", { cache: "no-store" }),
      ]);

      if (responses.some((response) => !response.ok)) {
        if (responses.some((response) => response.status === 401 || response.status === 403)) {
          router.replace("/admin/login");
          return;
        }
        throw new Error("Unable to load admin data");
      }

      const [dashboard, userData, hostelData, reviewData] = await Promise.all(
        responses.map((response) => response.json())
      );

      setStats(dashboard.stats);
      setUsers(userData.users);
      setHostels(hostelData.hostels);
      setReviews(reviewData.reviews);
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

  async function updateUser(id, isActive) {
    const response = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive }),
    });
    if (!response.ok) throw new Error("Unable to update account");
    await loadData();
  }

  async function updateHostel(id, status) {
    const response = await fetch("/api/admin/hostels", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (!response.ok) throw new Error("Unable to update hostel");
    await loadData();
  }

  async function updateReview(id, status) {
    setError("");
    setReviewActionId(id);
    try {
      const response = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to update review");
      }
      await loadData();
    } catch (actionError) {
      setError(actionError.message);
    } finally {
      setReviewActionId("");
    }
  }

  const owners = users.filter((user) => user.role === "hostelOwner");
  const regularUsers = users.filter((user) => user.role === "user");

  return (
    <main className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">
      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <section id="overview">
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-emerald-950">Dashboard overview</h1>
          <p className="mt-1 text-sm text-slate-600">Manage users, listings, bookings and student reviews.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          {cards.map(([key, label, icon]) => (
            <article
              key={key}
              className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#D9CFAF]/50 text-emerald-900">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                    {cardIcons[icon]}
                  </svg>
                </div>
                {loading && <div className="h-5 w-12 animate-pulse rounded bg-slate-100" />}
              </div>
              <p className="mt-5 text-3xl font-bold text-emerald-950">
                {loading ? "--" : stats?.[key] ?? 0}
              </p>
              <p className="mt-1 text-sm text-slate-500">{label}</p>
            </article>
          ))}
        </div>
      </section>

      <UserTable
        id="users"
        title="User management"
        users={regularUsers}
        onStatusChange={updateUser}
      />

      <UserTable
        id="owners"
        title="Hostel owner management"
        users={owners}
        onStatusChange={updateUser}
      />

      <section id="hostels" className="mt-6 overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
        <div className="border-b border-emerald-900/10 px-5 py-4">
          <h2 className="font-bold text-emerald-950">Hostel listing approvals</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-[#F4F0E6] text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-5 py-3">Hostel</th>
                <th className="px-5 py-3">Owner</th>
                <th className="px-5 py-3">Location</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hostels.map((hostel) => (
                <tr key={hostel._id}>
                  <td className="px-5 py-4 font-medium text-slate-900">{hostel.name}</td>
                  <td className="px-5 py-4 text-slate-600">
                    {hostel.owner?.name || "Unknown"}
                    <span className="block text-xs">{hostel.owner?.email}</span>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {[hostel.address, hostel.city].filter(Boolean).join(", ")}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge value={hostel.status} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      {hostel.status !== "approved" && (
                        <button
                          onClick={() => updateHostel(hostel._id, "approved")}
                          className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                        >
                          Approve
                        </button>
                      )}
                      {hostel.status !== "rejected" && (
                        <button
                          onClick={() => updateHostel(hostel._id, "rejected")}
                          className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && hostels.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center text-slate-500">
                    No hostel listings found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section id="reviews" className="mt-6 overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
        <div className="border-b border-emerald-900/10 px-5 py-4">
          <h2 className="font-bold text-emerald-950">Student review approvals</h2>
          <p className="mt-1 text-sm text-slate-600">
            Approved reviews appear on the public homepage and reviews page.
          </p>
        </div>
        <div className="grid gap-4 p-5 lg:grid-cols-2">
          {reviews.map((review) => (
            <article key={review._id} className="rounded-xl border border-emerald-900/10 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900">
                    {review.user?.name || "Deleted user"}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {review.hostel
                      ? `${review.hostel.name} · ${review.hostel.city}`
                      : "Hostel no longer available"}
                  </p>
                </div>
                <StatusBadge value="pending" />
              </div>
              <p className="mt-3 text-sm font-semibold text-amber-700">
                {review.rating} out of 5 stars
              </p>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
                {review.comment}
              </p>
              <p className="mt-3 text-xs text-slate-500">
                Submitted {new Date(review.createdAt).toLocaleDateString()}
              </p>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => updateReview(review._id, "rejected")}
                  disabled={Boolean(reviewActionId)}
                  className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => updateReview(review._id, "approved")}
                  disabled={Boolean(reviewActionId)}
                  className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                >
                  {reviewActionId === review._id ? "Saving…" : "Approve"}
                </button>
              </div>
            </article>
          ))}
          {!loading && !error && reviews.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500 lg:col-span-2">
              No reviews are waiting for approval.
            </p>
          )}
          {loading && reviews.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500 lg:col-span-2">
              Loading review submissions…
            </p>
          )}
        </div>
      </section>
    </main>
  );
}

function UserTable({ id, title, users, onStatusChange }) {
  return (
    <section id={id} className="mt-6 overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
      <div className="border-b border-emerald-900/10 px-5 py-4">
        <h2 className="font-bold text-emerald-950">{title}</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="bg-[#F4F0E6] text-xs uppercase tracking-wide text-slate-600">
            <tr>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Verification</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => (
              <tr key={user._id}>
                <td className="px-5 py-4 font-medium text-slate-900">{user.name}</td>
                <td className="px-5 py-4 text-slate-600">{user.email}</td>
                <td className="px-5 py-4">
                  <StatusBadge value={user.isVerified ? "verified" : "unverified"} />
                </td>
                <td className="px-5 py-4">
                  <StatusBadge value={user.isActive ? "active" : "disabled"} />
                </td>
                <td className="px-5 py-4 text-right">
                  <button
                    onClick={() => onStatusChange(user._id, !user.isActive)}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                      user.isActive
                        ? "border border-red-200 text-red-700 hover:bg-red-50"
                        : "bg-emerald-700 text-white hover:bg-emerald-800"
                    }`}
                  >
                    {user.isActive ? "Disable" : "Enable"}
                  </button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan="5" className="px-5 py-10 text-center text-slate-500">
                  No accounts found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function StatusBadge({ value }) {
  const styles = {
    verified: "bg-emerald-100 text-emerald-800",
    active: "bg-emerald-100 text-emerald-800",
    approved: "bg-emerald-100 text-emerald-800",
    unverified: "bg-amber-100 text-amber-800",
    pending: "bg-amber-100 text-amber-800",
    disabled: "bg-red-100 text-red-700",
    rejected: "bg-red-100 text-red-700",
  };

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[value] || "bg-slate-100 text-slate-700"}`}>
      {value}
    </span>
  );
}
