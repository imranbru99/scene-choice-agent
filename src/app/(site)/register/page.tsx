import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/forms";

export const metadata: Metadata = {
  title: "Register",
  description: "Open a Scene Choice learner account and write your first aim and two lines.",
};

export default function RegisterPage() {
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Register</p>
      <h1>Open a learner desk</h1>
      <p>A new account is a USER. You can write scenes for yourself and pick line A or line B. An admin assigns staff and admin roles.</p>
      <RegisterForm />
      <p>
        Already registered? <Link href="/login">Sign in.</Link>
      </p>
    </main>
  );
}
