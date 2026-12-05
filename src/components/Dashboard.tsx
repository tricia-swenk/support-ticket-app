"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  STATUSES,
  STATUS_STYLES,
  PRIORITY_STYLES,
  formatDate,
  formatTicketNumber,
  type Status,
  type Ticket,
} from "@/lib/tickets";
import Badge from "@/components/Badge";
import SetupNotice from "@/components/SetupNotice";
import TicketDetails from "@/components/TicketDetails";

type Filter = Status | "All";

const SUMMARY_STYLES: Record<Status, string> = {
  New: "text-blue-600",
  "In Progress": "text-amber-600",
  Resolved: "text-emerald-600",
};

export default function Dashboard() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("All");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Fetch every ticket from the database, newest first.
  const loadTickets = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("tickets")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      setError("Couldn't load tickets. Check your Supabase settings and try again.");
    } else {
      setError(null);
      setTickets(data as Ticket[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load data once when the page opens
    loadTickets();
  }, [loadTickets]);

  if (!isSupabaseConfigured) {
    return (
      <div className="mt-8">
        <SetupNotice />
      </div>
    );
  }

  const countFor = (status: Status) => tickets.filter((t) => t.status === status).length;
  const visibleTickets = filter === "All" ? tickets : tickets.filter((t) => t.status === filter);
  const selectedTicket = tickets.find((t) => t.id === selectedId) ?? null;

  // When a ticket is saved in the details panel, swap in the updated copy.
  function handleSaved(updated: Ticket) {
    setTickets((current) => current.map((t) => (t.id === updated.id ? updated : t)));
  }

  return (
    <>
      {/* Summary boxes */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(filter === status ? "All" : status)}
            className={`rounded-xl border bg-white p-5 text-left shadow-sm transition hover:border-indigo-300 ${
              filter === status ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-slate-200"
            }`}
          >
            <p className="text-sm font-medium text-slate-500">{status}</p>
            <p className={`mt-2 text-3xl font-bold ${SUMMARY_STYLES[status]}`}>
              {loading ? "–" : countFor(status)}
            </p>
          </button>
        ))}
      </div>

      {/* Filter + refresh */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
          {(["All", ...STATUSES] as Filter[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFilter(option)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                filter === option
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={loadTickets}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      {/* Ticket list */}
      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Ticket</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    Loading tickets…
                  </td>
                </tr>
              )}
              {!loading && visibleTickets.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    {filter === "All" ? "No tickets yet." : `No ${filter} tickets.`}
                  </td>
                </tr>
              )}
              {!loading &&
                visibleTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    onClick={() => setSelectedId(ticket.id)}
                    className="cursor-pointer transition hover:bg-indigo-50/50"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono font-medium text-indigo-600">
                      {formatTicketNumber(ticket.id)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                      {ticket.name}
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-slate-700">
                      <button
                        type="button"
                        className="truncate text-left hover:underline"
                        onClick={() => setSelectedId(ticket.id)}
                      >
                        {ticket.subject}
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{ticket.category}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {ticket.priority ? (
                        <Badge className={PRIORITY_STYLES[ticket.priority]}>{ticket.priority}</Badge>
                      ) : (
                        <span className="text-slate-400">Not set</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <Badge className={STATUS_STYLES[ticket.status]}>{ticket.status}</Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                      {formatDate(ticket.created_at)}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedTicket && (
        <TicketDetails
          key={selectedTicket.id}
          ticket={selectedTicket}
          onClose={() => setSelectedId(null)}
          onSaved={handleSaved}
        />
      )}
    </>
  );
}
