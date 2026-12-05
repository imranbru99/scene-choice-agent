import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";

export const metadata: Metadata = { title: "All scenes" };

export default async function AdminScenesPage() {
  const scenes = await prisma.scene.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      owner: { select: { name: true } },
      picks: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  return (
    <main id="main" className="wrap-wide page">
      <p className="kicker">Scenes</p>
      <h1>Every scene</h1>
      <div className="actions">
        <Link className="btn" href="/admin/scenes/new">
          New scene
        </Link>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Learner</th>
              <th>Key</th>
              <th>Pick</th>
              <th>Filing</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {scenes.map((scene) => (
              <tr key={scene.id}>
                <td>
                  <Link href={`/admin/scenes/${scene.id}`}>{scene.title}</Link>
                  {scene.archived ? " · archived" : ""}
                </td>
                <td>{scene.owner.name}</td>
                <td>{scene.key}</td>
                <td>{scene.picks[0]?.choice || "None"}</td>
                <td>{scene.filing || "Not filed"}</td>
                <td>{formatWhen(scene.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
