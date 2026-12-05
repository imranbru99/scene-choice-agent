import type { Metadata } from "next";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Admin CSV" };

export default async function AdminExportPage() {
  await requirePermission("export.scenes");
  return (
    <main id="main" className="wrap page">
      <p className="kicker">CSV</p>
      <h1>Download the whole desk</h1>
      <p>The scene file includes the stored key, the latest pick, and the current filing sentence.</p>
      <div className="actions">
        <a className="btn" href="/api/scenes/export">
          Scenes CSV
        </a>
        <a className="btn btn-slate" href="/api/picks/export">
          Picks CSV
        </a>
        <a className="btn btn-ghost" href="/api/filings/export">
          Filings CSV
        </a>
      </div>
    </main>
  );
}
