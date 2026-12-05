"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  PRIORITIES,
  STATUSES,
  STATUS_STYLES,
  formatDate,
  formatTicketNumber,
  type Priority,
  type Status,
  type Ticket,
} from "@/lib/tickets";
import Badge from "@/components/Badge";

type Props = {
  ticket: Ticket;
  onClose: () => void;
  onSaved: (ticket: Ticket) => void;
};

const fieldClass =
  "mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";

/** A panel that slides in from the right with one ticket's full details. */
export default function TicketDetails({ ticket, onClose, onSaved }: Props) {
  const [status, setStatus] = useState<Status>(ticket.status);
  const [priority, setPriority] = useState<Priority | "">(ticket.priority ?? "");
  const [notes, setNotes] = useState(ticket.internal_notes ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const hasChanges =
    status !== ticket.status ||
    priority !== (ticket.priority ?? "") ||
    notes !== (ticket.internal_notes ?? "");

  // Close the panel when the Escape key is pressed.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function handleSave() {
    setSaving(true);
    setMessage(null);

    const { data, error } = await supabase!
      .from("tickets")
      .update({
        status,
        priority: priority || null,
        internal_notes: notes.trim() || null,
      })
      .eq("id", ticket.id)
      .select("*")
      .single();

    setSaving(false);

    if (error) {
      console.error(error);
      setMessage({ type: "error", text: "Couldn't save changes. Please try again." });
      return;
    }

    onSaved(data as Ticket);
    setMessage({ type: "success", text: "Changes saved." });
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      {/* Dark background — click it to close */}
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />

      <aside className="relative flex h-full w-full max-w-lg flex-col bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <p className="font-mono text-sm font-medium text-indigo-600">
              {formatTicketNumber(ticket.id)}
            </p>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">{ticket.subject}</h2>
            <div className="mt-2">
              <Badge className={STATUS_STYLES[ticket.status]}>{ticket.status}</Badge>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1.5 text-xl leading-none text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            ×
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          {/* Customer info */}
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-slate-500">Customer</dt>
              <dd className="mt-0.5 font-medium text-slate-900">{ticket.name}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Email</dt>
              <dd className="mt-0.5 break-all font-medium text-slate-900">{ticket.email}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Category</dt>
              <dd className="mt-0.5 font-medium text-slate-900">{ticket.category}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Submitted</dt>
              <dd className="mt-0.5 font-medium text-slate-900">{formatDate(ticket.created_at)}</dd>
            </div>
          </dl>

          <div>
            <h3 className="text-sm font-medium text-slate-500">Description</h3>
            <p className="mt-1.5 whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-800 ring-1 ring-slate-200">
              {ticket.description}
            </p>
          </div>

          {/* Team controls */}
          <div className="space-y-5 border-t border-slate-200 pt-6">
            <h3 className="text-sm font-semibold text-slate-900">Manage ticket</h3>
            <div className="grid grid-cols-2 gap-4">
              <label className="block text-sm font-medium text-slate-700">
                Status
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as Status)}
                  className={fieldClass}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Priority
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority | "")}
                  className={fieldClass}
                >
                  <option value="">Not set</option>
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block text-sm font-medium text-slate-700">
              Internal notes
              <span className="ml-1 font-normal text-slate-400">(only visible to the team)</span>
              <textarea
                rows={5}
                maxLength={5000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Asked customer for a screenshot. Waiting on reply."
                className={fieldClass}
              />
            </label>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-6 py-4">
          <p
            className={`text-sm ${message?.type === "error" ? "text-rose-600" : "text-emerald-600"}`}
            role="status"
          >
            {message?.text}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !hasChanges}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
