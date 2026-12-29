import Link from "next/link";
import { Show } from "@clerk/nextjs";

export default function Home() {
  return (
    <div className="flex flex-col items-center gap-6 py-24 text-center">
      <h1 className="font-serif text-4xl font-bold">Trade Journal</h1>
      <p className="max-w-md text-muted">
        Log your trades, track P&amp;L, and filter your history by date range.
      </p>
      <Show when="signed-in">
        <Link
          href="/dashboard"
          className="btn btn-primary"
        >
          Go to Dashboard
        </Link>
      </Show>
      <Show when="signed-out">
        <p className="text-sm text-muted">Sign in to get started.</p>
      </Show>
    </div>
  );
}
