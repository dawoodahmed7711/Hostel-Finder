"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ReviewCard from "@/components/public/ReviewCard";
import SiteHeader from "@/components/shared/SiteHeader";

const pageSize = 12;

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetch(`/api/reviews?limit=${pageSize}&page=1`, { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Unable to load reviews.");
        }
        return result;
      })
      .then((result) => {
        if (!active) return;
        setReviews(result.reviews);
        setPage(result.page);
        setHasMore(result.hasMore);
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

  async function loadMore() {
    setLoadingMore(true);
    setError("");

    try {
      const response = await fetch(
        `/api/reviews?limit=${pageSize}&page=${page + 1}`,
        { cache: "no-store" }
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to load more reviews.");
      }

      setReviews((current) => [...current, ...result.reviews]);
      setPage(result.page);
      setHasMore(result.hasMore);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#242424]">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <Link
          href="/"
          className="text-sm font-semibold text-[#064E3B] hover:underline"
        >
          ← Home
        </Link>
        <div className="mx-auto mt-8 max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[.16em] text-[#064E3B]">
            Student experiences
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-jakarta)] text-3xl font-bold tracking-tight text-[#002117] sm:text-4xl">
            Hostel reviews
          </h1>
          <p className="mt-3 leading-7 text-[#454744]">
            Read reviews from students. Reviews appear here after admin approval.
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="mx-auto mt-8 max-w-3xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {loading ? (
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-48 animate-pulse rounded-2xl bg-white"
              />
            ))}
          </div>
        ) : reviews.length ? (
          <>
            <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {reviews.map((review) => (
                <ReviewCard key={review._id} review={review} />
              ))}
            </div>
            {hasMore && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="rounded-full bg-[#064E3B] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0B513D] disabled:cursor-wait disabled:opacity-60"
                >
                  {loadingMore ? "Loading…" : "Load more reviews"}
                </button>
              </div>
            )}
          </>
        ) : !error ? (
          <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-dashed border-[#064E3B]/20 bg-white p-8 text-center">
            <p className="font-semibold text-[#064E3B]">
              No approved reviews yet.
            </p>
            <p className="mt-2 text-sm text-[#454744]">
              Student reviews will appear here after they are approved.
            </p>
          </div>
        ) : null}
      </main>
    </div>
  );
}
