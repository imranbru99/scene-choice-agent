import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using the Scene Choice desk, including roles, listed prices, and local data.",
};

export default function TermsPage() {
  return (
    <main id="main" className="wrap page prose">
      <p className="kicker">Terms</p>
      <h1>Using the Clay Court desk</h1>
      <p>Scene Choice is a local workplace writing desk. You may open a learner account, write scenes, and pick line A or line B. You agree to write ordinary workplace sentences and to keep other people&apos;s private details out of the lines.</p>
      <p>ADMIN, STAFF, and USER are the only roles. Staff may edit scenes, run AIM_FILE, and update account details other than roles. Staff may not delete an account and may not edit role permissions. The server actions refuse those requests.</p>
      <p>Listed prices are planning figures. This site has no checkout. A message on the contact form is a request for a person to read, not an order.</p>
      <p>The filing sentence reports whether a pick matched a stored key. It is not a promise about a workplace outcome, a performance review, or a legal position.</p>
      <p>You may stop using the desk at any time. An admin can deactivate or delete an account, except that the last active admin must remain.</p>
    </main>
  );
}
