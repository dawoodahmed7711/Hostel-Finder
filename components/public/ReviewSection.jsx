"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ReviewCard from "@/components/public/ReviewCard";

export default function ReviewSection() {
  const [reviews, setReviews] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [hostelId, setHostelId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/reviews?limit=6", { cache: "no-store" }).then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to load reviews.");
        return result.reviews;
      }),
      fetch("/api/hostels", { cache: "no-store" }).then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to load hostels.");
        return result.hostels;
      }),
    ])
      .then(([loadedReviews, loadedHostels]) => {
        if (!active) return;
        setReviews(loadedReviews);
        setHostels(loadedHostels);
        setHostelId(loadedHostels[0]?._id || "");
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function submitReview(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostelId, rating, comment }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to submit review.");
      setComment("");
      setNotice(result.message);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="reviews" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="rounded-[2rem] bg-[#E9F3EC] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[.16em] text-[#064E3B]">Student experiences</p>
          <h2 className="mt-3 font-[family-name:var(--font-jakarta)] text-3xl font-bold tracking-tight text-[#002117] sm:text-4xl">
            What students say
          </h2>
          <p className="mt-3 leading-7 text-[#454744]">
            Verified students can review approved listings. Reviews appear after admin approval.
          </p>
        </div>

        {error && (
          <p role="alert" className="mx-auto mt-6 max-w-3xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="mx-auto mt-6 max-w-3xl rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm text-[#064E3B]">
            {notice}
          </p>
        )}

        {loading ? (
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((item) => <div key={item} className="h-48 animate-pulse rounded-2xl bg-white/70" />)}
          </div>
        ) : reviews.length ? (
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {reviews.map((review) => (
              <ReviewCard key={review._id} review={review} />
            ))}
          </div>
        ) : !error ? (
          <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-dashed border-[#064E3B]/20 bg-white/80 p-6 text-center">
            <p className="font-semibold text-[#064E3B]">No approved reviews yet.</p>
            <p className="mt-2 text-sm text-[#454744]">Student reviews appear after an admin approves them.</p>
          </div>
        ) : null}

        <div className="mt-6 text-center">
          <Link
            href="/reviews"
            className="text-sm font-bold text-[#064E3B] hover:underline"
          >
            View all student reviews <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="mx-auto mt-10 grid max-w-5xl gap-8 rounded-2xl bg-white p-5 shadow-sm sm:p-7 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-[#064E3B]">Add a review</p>
            <h3 className="mt-2 font-[family-name:var(--font-jakarta)] text-2xl font-bold text-[#242424]">
              Help another student choose well.
            </h3>
            <p className="mt-3 text-sm leading-6 text-[#454744]">
              Share an honest review of an approved hostel. You need a verified student account, and each student can review a hostel once. Reviews are published after admin approval.
            </p>
            <Link href="/login" className="mt-5 inline-flex text-sm font-bold text-[#064E3B] hover:underline">
              Sign in to your student account <span className="ml-1" aria-hidden="true">→</span>
            </Link>
          </div>

          <form onSubmit={submitReview} className="space-y-4">
            <label className="block text-sm font-semibold text-[#242424]">
              Hostel
              <select
                required
                value={hostelId}
                onChange={(event) => setHostelId(event.target.value)}
                disabled={!hostels.length}
                className="mt-1.5 w-full rounded-xl border border-[#C6C7C2] bg-[#F5F5F0] px-3 py-3 text-sm outline-none focus:border-[#064E3B] focus:ring-2 focus:ring-[#064E3B]/10"
              >
                {hostels.length ? hostels.map((hostel) => (
                  <option key={hostel._id} value={hostel._id}>
                    {hostel.name} — {hostel.city}
                  </option>
                )) : <option value="">No approved hostels available</option>}
              </select>
            </label>
            <fieldset>
              <legend className="text-sm font-semibold text-[#242424]">Your rating</legend>
              <div className="mt-1 flex gap-1" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`${value} star${value === 1 ? "" : "s"}`}
                    onClick={() => setRating(value)}
                    className={`text-3xl leading-none transition hover:scale-110 ${value <= rating ? "text-amber-500" : "text-slate-300"}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="block text-sm font-semibold text-[#242424]">
              Your review
              <textarea
                required
                minLength={10}
                maxLength={1000}
                rows={4}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="What should another student know about this hostel?"
                className="mt-1.5 w-full resize-y rounded-xl border border-[#C6C7C2] bg-[#F5F5F0] px-3 py-3 text-sm font-normal outline-none focus:border-[#064E3B] focus:ring-2 focus:ring-[#064E3B]/10"
              />
              <span className="mt-1 block text-xs font-normal text-[#767774]">{comment.length}/1000 characters</span>
            </label>
            <button
              type="submit"
              disabled={submitting || !hostels.length}
              className="rounded-full bg-[#064E3B] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0B513D] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Submitting…" : "Submit review"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
