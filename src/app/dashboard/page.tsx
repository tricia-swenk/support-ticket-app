import type { Metadata } from "next";
import Dashboard from "@/components/Dashboard";

export const metadata: Metadata = {
  title: "Team dashboard · Mini Help Desk",
};

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Team dashboard</h1>
      <p className="mt-1 text-sm text-slate-600">
        Review incoming requests, set priorities and keep track of progress.
      </p>
      <Dashboard />
    </div>
  );
}
