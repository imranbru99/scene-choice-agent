import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";

export const metadata: Metadata = { title: "All filings" };

export default async function AdminFilingsPage() {
  const filings = await prisma.sceneFiling.findMany({
    orderBy: { createdAt: "desc" },
    include: { scene: { select: { id: true, title: true } } },
    take: 300,
  });
  return (
    <main id="main" className="wrap-wide page">
      <p className="kicker">Filings</p>
      <h1>Every filing sentence</h1>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Scene</th>
              <th>Sentence</th>
              <th>When</th>
            </tr>
          </thead>
          <tbody>
            {filings.map((filing) => (
              <tr key={filing.id}>
                <td>
                  <Link href={`/admin/scenes/${filing.scene.id}`}>{filing.scene.title}</Link>
                </td>
                <td>{filing.line}</td>
                <td>{formatWhen(filing.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
