import type { Metadata } from "next";
import { Banner } from "@/components/banner";
import { prisma } from "@/lib/db";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const rows = await prisma.setting.findMany();
  const map = new Map(rows.map((row) => [row.key, row.value]));
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Settings</p>
      <h1>Desk settings</h1>
      <Banner saved={query.saved} error={query.error} />
      <form className="stack-form paper" action={saveSettings}>
        <label className="field">
          <span>Product name</span>
          <input name="companyName" maxLength={80} defaultValue={map.get("companyName") || "Scene Choice"} />
        </label>
        <label className="field">
          <span>Support email</span>
          <input name="supportEmail" type="email" defaultValue={map.get("supportEmail") || "hello@scenechoice.test"} />
        </label>
        <label className="field">
          <span>Desk name</span>
          <input name="deskName" maxLength={80} defaultValue={map.get("deskName") || "Clay Court desk"} />
        </label>
        <label className="check">
          <input type="checkbox" name="sceneEnabled" defaultChecked={(map.get("sceneEnabled") || "true") === "true"} />
          <span>sceneEnabled — AIM_FILE may write filing sentences</span>
        </label>
        <button className="btn" type="submit">
          Save settings
        </button>
      </form>
    </main>
  );
}
