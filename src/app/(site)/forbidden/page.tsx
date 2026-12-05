import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Forbidden",
  description: "That action is outside your Scene Choice role. Staff cannot edit roles or delete accounts.",
};

export default function ForbiddenPage() {
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Forbidden</p>
      <h1>That action stays with an admin</h1>
      <p>
        Your account is signed in, and this screen is outside the role. Staff can add scenes, edit account details, and run AIM_FILE. Staff cannot edit roles and cannot delete users. The server action refuses the request before it changes anything.
      </p>
      <div className="actions">
        <Link className="btn" href="/board">
          Back to the board
        </Link>
        <Link className="btn btn-ghost" href="/">
          Home
        </Link>
      </div>
    </main>
  );
}
