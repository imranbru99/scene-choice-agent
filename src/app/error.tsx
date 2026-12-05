"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Error</p>
      <h1>This page hit a snag</h1>
      <p>The desk could not finish loading this view. You can try again, or read what a server error means on Scene Choice.</p>
      <div className="actions">
        <button className="btn" type="button" onClick={() => reset()}>
          Try again
        </button>
        <Link className="btn btn-ghost" href="/server-error">
          About server errors
        </Link>
      </div>
    </main>
  );
}
