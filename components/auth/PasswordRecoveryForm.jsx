"use client";

import Link from "next/link";
import { useState } from "react";
import SiteHeader from "@/components/shared/SiteHeader";

export default function PasswordRecoveryForm({ mode, token = "" }) {
  const isReset = mode === "reset";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const response = await fetch(
        isReset ? "/api/auth/reset-password" : "/api/auth/forgot-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isReset ? { token, password } : { email }
          ),
        }
      );
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to process request.");
      setMessage(result.message);
      setEmail("");
      setPassword("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FBFAF6]">
      <SiteHeader />
      <main className="mx-auto max-w-lg px-4 py-14 sm:px-6">
        <Link href="/login" className="text-sm font-semibold text-emerald-800 hover:text-emerald-950">← Back to login</Link>
        <h1 className="mt-6 text-3xl font-bold text-emerald-950">
          {isReset ? "Choose a new password" : "Reset your password"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {isReset
            ? "Choose a strong password you have not used here before."
            : "Enter your account email and we’ll send a password reset link if it matches an active account."}
        </p>
        {error && <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {message && <div role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{message}</div>}

        <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-sm">
          {isReset ? (
            <label className="block text-sm font-semibold text-slate-700">
              New password
              <input
                type="password"
                required
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-emerald-700"
              />
            </label>
          ) : (
            <label className="block text-sm font-semibold text-slate-700">
              Email address
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-emerald-700"
              />
            </label>
          )}
          <button
            disabled={submitting || (isReset && !token)}
            className="w-full rounded-lg bg-emerald-900 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {submitting ? "Please wait…" : isReset ? "Reset password" : "Send reset link"}
          </button>
        </form>
        {message && isReset && (
          <Link href="/login" className="mt-5 inline-block font-semibold text-emerald-800">Continue to login</Link>
        )}
      </main>
    </div>
  );
}
