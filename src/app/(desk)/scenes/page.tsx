import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Scenes" };

export default async function ScenesPage() {
  const user = await requireUser();
  const where = can(user, "scenes.read.all") ? {} : { ownerId: user.id };
  const scenes = await prisma.scene.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: {
      owner: { select: { name: true } },
      picks: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  return (
    <main id="main" className="wrap-wide page">
      <p className="kicker">Scenes</p>
      <h1>Aims and lines</h1>
      <div className="actions">
        <Link className="btn" href="/scenes/new">
          New scene
        </Link>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Learner</th>
              <th>Pick</th>
              <th>Filing</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {scenes.map((scene) => (
              <tr key={scene.id}>
                <td>
                  <Link href={`/scenes/${scene.id}`}>{scene.title}</Link>
                  {scene.archived ? " · archived" : ""}
                </td>
                <td>{scene.owner.name}</td>
                <td>{scene.picks[0]?.choice || "None"}</td>
                <td>{scene.filing || "Not filed"}</td>
                <td>{formatWhen(scene.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {scenes.length === 0 ? <p>No scenes on this account yet.</p> : null}
    </main>
  );
}
