import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";

export const metadata: Metadata = { title: "All picks" };

export default async function AdminPicksPage() {
  const picks = await prisma.scenePick.findMany({
    orderBy: { createdAt: "desc" },
    include: { scene: { select: { id: true, title: true, key: true } }, picker: { select: { name: true } } },
    take: 300,
  });
  return (
    <main id="main" className="wrap-wide page">
      <p className="kicker">Picks</p>
      <h1>Every pick</h1>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Scene</th>
              <th>Pick</th>
              <th>Key</th>
              <th>Same letter</th>
              <th>Picker</th>
              <th>When</th>
            </tr>
          </thead>
          <tbody>
            {picks.map((pick) => (
              <tr key={pick.id}>
                <td>
                  <Link href={`/admin/scenes/${pick.scene.id}`}>{pick.scene.title}</Link>
                </td>
                <td>{pick.choice}</td>
                <td>{pick.scene.key}</td>
                <td>{pick.choice === pick.scene.key ? "Match" : "Miss"}</td>
                <td>{pick.picker?.name || "Former account"}</td>
                <td>{formatWhen(pick.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
