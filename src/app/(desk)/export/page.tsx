import type { Metadata } from "next";

export const metadata: Metadata = { title: "CSV" };

export default function ExportPage() {
  return (
    <main id="main" className="wrap page">
      <p className="kicker">CSV</p>
      <h1>Download your rows</h1>
      <p>A learner download includes scenes you own, without the stored key. Staff and admin downloads include every scene and the key.</p>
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
