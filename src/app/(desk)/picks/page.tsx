import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Picks" };

export default async function PicksPage() {
  const user = await requireUser();
  const picks = await prisma.scenePick.findMany({
    where: can(user, "scenes.read.all") ? {} : { scene: { ownerId: user.id } },
    orderBy: { createdAt: "desc" },
    include: { scene: { select: { id: true, title: true, key: true } }, picker: { select: { name: true } } },
    take: 200,
  });
  const showKey = can(user, "scenes.read.all");
  return (
    <main id="main" className="wrap-wide page">
      <p className="kicker">Picks</p>
      <h1>Letters the desk stored</h1>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Scene</th>
              <th>Pick</th>
              {showKey ? <th>Key</th> : null}
              <th>Picker</th>
              <th>When</th>
            </tr>
          </thead>
          <tbody>
            {picks.map((pick) => (
              <tr key={pick.id}>
                <td>
                  <Link href={`/scenes/${pick.scene.id}`}>{pick.scene.title}</Link>
                </td>
                <td>{pick.choice}</td>
                {showKey ? <td>{pick.scene.key}</td> : null}
                <td>{pick.picker?.name || "Former account"}</td>
                <td>{formatWhen(pick.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {picks.length === 0 ? <p>No picks yet. Open a scene and choose line A or line B.</p> : null}
    </main>
  );
}
