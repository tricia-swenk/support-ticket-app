/** Shown instead of the app when the Supabase environment variables are missing. */
export default function SetupNotice() {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-amber-900">
      <h2 className="font-semibold">Almost there: connect the database</h2>
      <p className="mt-2 text-sm leading-6">
        This app needs two settings to talk to Supabase:{" "}
        <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
        <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>.
        Add them to a <code className="rounded bg-amber-100 px-1">.env.local</code> file (or to
        your Vercel project settings) and restart. The README explains how.
      </p>
    </div>
  );
}
