"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

// The demo account shown to visitors. The password comes from a setting
// (NEXT_PUBLIC_DEMO_PASSWORD) so it can be changed without editing code.
const DEMO_EMAIL = "demo@minihelpdesk.app";
const DEMO_PASSWORD = process.env.NEXT_PUBLIC_DEMO_PASSWORD ?? "";

const inputClass =
  "mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";

/** The team sign-in form, shown on /dashboard to anyone who isn't logged in. */
export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSigningIn(true);
    setError(null);

    const { error } = await supabase!.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    // On success, the dashboard appears automatically (see DashboardGate).
    if (error) {
      console.error(error);
      setError(
        error.message === "Invalid login credentials"
          ? "That email and password don't match an account. Please try again."
          : "Couldn't sign you in right now. Please try again in a moment.",
      );
      setSigningIn(false);
    }
  }

  function fillDemoLogin() {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError(null);
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
      <div className="text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-indigo-600 text-lg font-semibold text-white">
          ?
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
          Sign in to the team dashboard
        </h1>
        <p className="mt-2 text-sm text-slate-600">For Mini Help Desk support team members.</p>
      </div>

      {DEMO_PASSWORD && (
        <div className="mt-8 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-900">
          <p className="font-semibold">Recruiters and visitors: try the demo login</p>
          <dl className="mt-2 space-y-1">
            <div className="flex gap-2">
              <dt className="w-20 shrink-0 text-indigo-700">Email</dt>
              <dd className="break-all font-mono">{DEMO_EMAIL}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-20 shrink-0 text-indigo-700">Password</dt>
              <dd className="break-all font-mono">{DEMO_PASSWORD}</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={fillDemoLogin}
            className="mt-3 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm ring-1 ring-indigo-200 transition hover:bg-indigo-100"
          >
            Fill in demo login
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <label className="block text-sm font-medium text-slate-700">
          Email address
          <input
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Password
          <input
            required
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </label>

        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={signingIn}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {signingIn ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-center text-xs text-slate-500">
          Team accounts are created by an administrator. There is no public sign-up.
        </p>
      </form>
    </div>
  );
}
