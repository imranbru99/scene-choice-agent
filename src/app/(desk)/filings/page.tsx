import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Filings" };

export default async function FilingsPage() {
  const user = await requireUser();
  const filings = await prisma.sceneFiling.findMany({
    where: can(user, "scenes.read.all") ? {} : { scene: { ownerId: user.id } },
    orderBy: { createdAt: "desc" },
    include: { scene: { select: { id: true, title: true } } },
    take: 200,
  });
  return (
    <main id="main" className="wrap-wide page">
      <p className="kicker">Filings</p>
      <h1>Sentences AIM_FILE wrote</h1>
      <p>Each row is one of the two filing sentences, stored when a job ran with sceneEnabled on.</p>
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
                  <Link href={`/scenes/${filing.scene.id}`}>{filing.scene.title}</Link>
                </td>
                <td>{filing.line}</td>
                <td>{formatWhen(filing.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filings.length === 0 ? <p>No filings yet. A pick waits until AIM_FILE runs.</p> : null}
    </main>
  );
}
