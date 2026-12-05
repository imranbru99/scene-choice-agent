import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Server error",
  description: "What a Scene Choice server error means, and how to try the page again.",
};

export default function ServerErrorPage() {
  return (
    <main id="main" className="wrap page prose">
      <p className="kicker">Server error</p>
      <h1>The desk could not finish the page</h1>
      <p>A server error means this view failed while it was rendering. Your scenes, picks, and filings stay in the database. The failure is the page, not a deleted row.</p>
      <p>Use Try again on the error screen. If the same page fails twice, sign in again or return home. An admin can read the audit log for recent changes. This page itself is a normal explanation. It is not a crashed route.</p>
      <p>
        <Link href="/">Return home</Link>
      </p>
    </main>
  );
}
