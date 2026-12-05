import TicketForm from "@/components/TicketForm";

export default function HomePage() {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-5 lg:py-16">
      <section className="lg:col-span-2">
        <p className="text-sm font-semibold text-indigo-600">Customer support</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          How can we help?
        </h1>
        <p className="mt-4 text-base leading-7 text-slate-600">
          Tell us what&apos;s going on and our support team will get back to you. You&apos;ll get a
          ticket number right away so you can track your request.
        </p>
        <ul className="mt-8 space-y-4 text-sm text-slate-600">
          <li className="flex gap-3">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs text-indigo-700">1</span>
            Share a few details about the problem.
          </li>
          <li className="flex gap-3">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs text-indigo-700">2</span>
            Get your ticket number instantly.
          </li>
          <li className="flex gap-3">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs text-indigo-700">3</span>
            We reply by email, usually within one business day.
          </li>
        </ul>
      </section>

      <section className="lg:col-span-3">
        <TicketForm />
      </section>
    </div>
  );
}
