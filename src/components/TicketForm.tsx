"use client";

import { useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { CATEGORIES, formatTicketNumber } from "@/lib/tickets";
import SetupNotice from "@/components/SetupNotice";

const emptyForm = {
  name: "",
  email: "",
  subject: "",
  category: "",
  description: "",
};

const inputClass =
  "mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";

export default function TicketForm() {
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketNumber, setTicketNumber] = useState<number | null>(null);

  if (!isSupabaseConfigured) return <SetupNotice />;

  // Updates one field of the form as the customer types.
  function update(field: keyof typeof emptyForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    // Save the new ticket using the "create_ticket" database function
    // (see supabase/add-login.sql). Visitors aren't allowed to read tickets,
    // so the function saves the ticket and sends back only its number.
    const { data, error } = await supabase!.rpc("create_ticket", {
      p_name: form.name.trim(),
      p_email: form.email.trim(),
      p_subject: form.subject.trim(),
      p_category: form.category,
      p_description: form.description.trim(),
    });

    setSubmitting(false);

    if (error || typeof data !== "number") {
      console.error(error ?? "create_ticket did not return a ticket number");
      setError("Sorry, we couldn't send your request. Please try again in a moment.");
      return;
    }

    setTicketNumber(data);
    setForm(emptyForm);
  }

  // The friendly confirmation shown after a successful submit.
  if (ticketNumber !== null) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
          ✓
        </div>
        <h2 className="mt-5 text-2xl font-semibold text-slate-900">Thanks, we&apos;ve got it!</h2>
        <p className="mt-2 text-slate-600">Your support request has been received.</p>
        <div className="mx-auto mt-6 inline-block rounded-xl bg-slate-50 px-6 py-4 ring-1 ring-slate-200">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Your ticket number</p>
          <p className="mt-1 font-mono text-3xl font-bold text-indigo-600">
            {formatTicketNumber(ticketNumber)}
          </p>
        </div>
        <p className="mx-auto mt-6 max-w-sm text-sm text-slate-600">
          Keep this number handy. Our team will reply to you by email, usually within one business day.
        </p>
        <button
          type="button"
          onClick={() => setTicketNumber(null)}
          className="mt-8 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Submit another request
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Your name
          <input
            required
            maxLength={100}
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="Alex Morgan"
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Email address
          <input
            required
            type="email"
            maxLength={200}
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="alex@example.com"
            className={inputClass}
          />
        </label>
      </div>

      <label className="block text-sm font-medium text-slate-700">
        Subject
        <input
          required
          maxLength={200}
          value={form.subject}
          onChange={(e) => update("subject", e.target.value)}
          placeholder="A short summary of the issue"
          className={inputClass}
        />
      </label>

      <label className="block text-sm font-medium text-slate-700">
        Category
        <select
          required
          value={form.category}
          onChange={(e) => update("category", e.target.value)}
          className={inputClass}
        >
          <option value="" disabled>
            Choose a category
          </option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium text-slate-700">
        Describe the problem
        <textarea
          required
          rows={6}
          maxLength={5000}
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="What happened? What did you expect to happen? Any steps to reproduce?"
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
        disabled={submitting}
        className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Sending…" : "Submit request"}
      </button>
      <p className="text-center text-xs text-slate-500">
        Demo app: please use made-up details only.
      </p>
    </form>
  );
}
