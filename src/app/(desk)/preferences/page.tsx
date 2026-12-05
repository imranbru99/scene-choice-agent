import type { Metadata } from "next";
import { Banner } from "@/components/banner";
import { savePreferences } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Preferences" };

export default async function PreferencesPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Preferences</p>
      <h1>Notices and theme</h1>
      <Banner saved={query.saved} />
      <form className="paper stack-form" action={savePreferences}>
        <label className="check">
          <input type="checkbox" name="notifyOnScene" defaultChecked={user.notifyOnScene} />
          <span>Leave a desk notice when AIM_FILE writes a sentence on a scene I own</span>
        </label>
        <button className="btn" type="submit">
          Save preferences
        </button>
      </form>
      <p>The dark and light toggle in the header is stored in this browser. It is separate from the account.</p>
    </main>
  );
}
