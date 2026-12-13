"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to sign in as admin.");
      }

      router.replace("/admin/dashboard");
      router.refresh();
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F0E6] px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-xl sm:p-8">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-950">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-900 font-bold text-[#E8DFC5]">H</span>
          Hostel Finder
        </Link>
        <p className="mt-8 text-sm font-bold uppercase tracking-[.16em] text-emerald-700">Private access</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-emerald-950">Admin sign in</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Sign in with the Gmail address and password provisioned for your admin account.
        </p>

        {error && (
          <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-slate-700">
            Admin Gmail
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10"
              placeholder="admin@gmail.com"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Password
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10"
            />
          </label>
          <button
            disabled={submitting}
            className="w-full rounded-lg bg-emerald-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Signing in…" : "Sign in to admin dashboard"}
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-slate-500">
          Admin accounts are provisioned privately. There is no public admin registration.
        </p>
      </section>
    </main>
  );
}
