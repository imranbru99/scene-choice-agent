import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/forms";
import { safeNext } from "@/lib/validators";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to the Scene Choice desk with your email and password.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const query = await searchParams;
  const next = safeNext(query.next || "/board");
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Sign in</p>
      <h1>Open your scenes</h1>
      <p>Use the email and password for this install. A seed desk includes an admin, a staff account, and a learner.</p>
      <LoginForm next={next} />
      <p>
        Need an account? <Link href="/register">Register as a learner.</Link>
      </p>
    </main>
  );
}
