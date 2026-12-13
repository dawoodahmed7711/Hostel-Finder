"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import SiteHeader from "@/components/shared/SiteHeader";

export default function AuthForm({
  mode,
  initialRole = "user",
  verified = false,
}) {
  const router = useRouter();
  const isSignup = mode === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(initialRole);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(
    verified ? "Your email is verified. You can now sign in." : ""
  );
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const response = await fetch(
        isSignup ? "/api/auth/signup" : "/api/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isSignup ? { name, email, password, role } : { email, password }
          ),
        }
      );
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Authentication failed.");

      if (isSignup) {
        setMessage(`${result.message} Check your inbox for the verification link.`);
        setName("");
        setEmail("");
        setPassword("");
        return;
      }

      if (result.user.role === "admin") router.push("/admin/dashboard");
      else if (result.user.role === "hostelOwner") router.push("/owner");
      else router.push("/dashboard");
      router.refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FBFAF6]">
      <SiteHeader />
      <main className="mx-auto grid min-h-[calc(100vh-72px)] max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
        <section className="hidden overflow-hidden rounded-3xl lg:block">
          {isSignup ? (
            <div className="flex min-h-[540px] flex-col items-center justify-center">
              <Image
                src="/tom-signup.png"
                alt="Tom cartoon"
                width={1024}
                height={1024}
                className="max-h-[430px] w-full object-contain"
              />
              <p className="mt-2 text-center text-3xl font-bold text-emerald-950">
                Please Create Your Account...
              </p>
            </div>
          ) : (
            <div className="flex min-h-[540px] flex-col items-center justify-center">
              <Image
                src="/ice-man-login.png"
                alt="Olaf ice man cartoon"
                width={1024}
                height={1024}
                className="max-h-[430px] w-full object-contain"
              />
              <p className="mt-2 text-center text-3xl font-bold text-emerald-950">
                Welcome Back Fillaz!!
              </p>
            </div>
          )}
        </section>

        <section className="mx-auto w-full max-w-md">
          <Link href="/" className="text-sm font-semibold text-emerald-800 hover:text-emerald-950">← Back to explore</Link>
          <h1 className="mt-6 text-3xl font-bold tracking-tight text-emerald-950">
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {isSignup
              ? "Join Hostel Finder to save places or list your hostel."
              : "Sign in to continue to your Hostel Finder account."}
          </p>

          {error && <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          {message && <div role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{message}</div>}

          <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm sm:p-6">
            {isSignup && (
              <>
                <label className="block text-sm font-semibold text-slate-700">
                  Full name
                  <input value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} autoComplete="name" className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10" />
                </label>
                <label className="block text-sm font-semibold text-slate-700">
                  I want to
                  <select value={role} onChange={(event) => setRole(event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-normal outline-none focus:border-emerald-700">
                    <option value="user">Find a hostel</option>
                    <option value="hostelOwner">List my hostel</option>
                  </select>
                </label>
              </>
            )}
            <label className="block text-sm font-semibold text-slate-700">
              Email address
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Password
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={isSignup ? 8 : undefined} autoComplete={isSignup ? "new-password" : "current-password"} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10" />
              {isSignup && <span className="mt-1 block text-xs font-normal text-slate-500">Use at least 8 characters.</span>}
            </label>
            <button disabled={submitting} className="w-full rounded-lg bg-emerald-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? "Please wait…" : isSignup ? "Create account" : "Log in"}
            </button>
            {!isSignup && (
              <div className="text-right">
                <Link href="/forgot-password" className="text-sm font-semibold text-emerald-800 hover:text-emerald-950">
                  Forgot password?
                </Link>
              </div>
            )}
            {isSignup && <p className="text-xs leading-5 text-slate-500">You’ll need to verify your email before logging in.</p>}
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            {isSignup ? "Already have an account?" : "New to Hostel Finder?"}{" "}
            <Link href={isSignup ? "/login" : "/signup"} className="font-bold text-emerald-800 hover:text-emerald-950">
              {isSignup ? "Log in" : "Create an account"}
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
