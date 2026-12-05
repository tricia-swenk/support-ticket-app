"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import Dashboard from "@/components/Dashboard";
import SetupNotice from "@/components/SetupNotice";
import SignIn from "@/components/SignIn";

/**
 * Decides what to show on /dashboard:
 *  - logged in      → the team dashboard, with a "Log out" button
 *  - not logged in  → the sign-in page
 *
 * This screen is the friendly front door. The real lock is in the database
 * rules (supabase/add-login.sql): without a login, Supabase refuses to
 * return or change any tickets, even if someone skipped this screen.
 */
export default function DashboardGate() {
  // undefined = still checking, null = not logged in
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    // Supabase tells us right away whether someone is logged in, and again
    // whenever they log in or out.
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (!newSession) setLoggingOut(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <SetupNotice />
      </div>
    );
  }

  if (session === undefined) {
    return <p className="px-4 py-16 text-center text-sm text-slate-500">Loading…</p>;
  }

  if (session === null) {
    return <SignIn />;
  }

  async function handleLogOut() {
    setLoggingOut(true);
    const { error } = await supabase!.auth.signOut();
    if (error) {
      console.error(error);
      setLoggingOut(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Team dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review incoming requests, set priorities and keep track of progress.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <p className="hidden text-sm text-slate-500 sm:block">
            Signed in as <span className="font-medium text-slate-700">{session.user.email}</span>
          </p>
          <button
            type="button"
            onClick={handleLogOut}
            disabled={loggingOut}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingOut ? "Logging out…" : "Log out"}
          </button>
        </div>
      </div>
      <Dashboard />
    </div>
  );
}
