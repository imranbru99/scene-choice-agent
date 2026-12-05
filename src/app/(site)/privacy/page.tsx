import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Scene Choice stores: accounts, scenes, picks, filings, and contact messages on a local SQLite file.",
};

export default function PrivacyPage() {
  return (
    <main id="main" className="wrap page prose">
      <p className="kicker">Privacy</p>
      <h1>What stays on this install</h1>
      <p>Scene Choice keeps its data in a SQLite file at prisma/dev.db on the machine that runs the desk. There is no separate analytics vendor and no mailing list.</p>
      <h2>Accounts</h2>
      <p>An account stores a name, email, optional phone and address, a role, and a password hash made with bcrypt. The sign-in cookie is an httpOnly JWT signed with HS256. It lasts seven days. JavaScript on the page cannot read it.</p>
      <h2>Scenes</h2>
      <p>A scene stores a title, an aim, line A, line B, the key A or B, picks, and filing sentences. The audit trail records that a scene changed. It does not copy the aim or the lines into the trail.</p>
      <h2>Messages</h2>
      <p>The contact form stores the name, email, subject, and message for an admin. Nothing is forwarded to an inbox outside this database.</p>
      <h2>Theme</h2>
      <p>The dark or light choice is saved in local storage on your browser under the key scenechoice-theme. It is not sent to the server.</p>
      <h2>Export</h2>
      <p>CSV downloads contain the rows you are allowed to see. A learner export of scenes omits the stored key. Staff and admin exports include it.</p>
    </main>
  );
}
