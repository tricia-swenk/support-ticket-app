// Shared ticket types, options and small helper functions.

export const CATEGORIES = ["Billing", "Technical Issue", "Account", "Other"] as const;
export const STATUSES = ["New", "In Progress", "Resolved"] as const;
export const PRIORITIES = ["Low", "Medium", "High"] as const;

export type Category = (typeof CATEGORIES)[number];
export type Status = (typeof STATUSES)[number];
export type Priority = (typeof PRIORITIES)[number];

export type Ticket = {
  id: number;
  created_at: string;
  updated_at: string;
  name: string;
  email: string;
  subject: string;
  category: Category;
  description: string;
  status: Status;
  priority: Priority | null;
  internal_notes: string | null;
};

/** Turns 1001 into "#1001". */
export function formatTicketNumber(id: number) {
  return `#${id}`;
}

/** Turns a database date into something like "Dec 5, 2026, 3:42 PM". */
export function formatDate(value: string) {
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Colour styles for each status badge. */
export const STATUS_STYLES: Record<Status, string> = {
  New: "bg-blue-50 text-blue-700 ring-blue-600/20",
  "In Progress": "bg-amber-50 text-amber-800 ring-amber-600/20",
  Resolved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
};

/** Colour styles for each priority badge. */
export const PRIORITY_STYLES: Record<Priority, string> = {
  Low: "bg-slate-100 text-slate-600 ring-slate-500/20",
  Medium: "bg-orange-50 text-orange-700 ring-orange-600/20",
  High: "bg-rose-50 text-rose-700 ring-rose-600/20",
};
