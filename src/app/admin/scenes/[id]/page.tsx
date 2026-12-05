import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner } from "@/components/banner";
import { SceneForm } from "@/components/forms";
import { SceneStage } from "@/components/scene-stage";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { enqueueAimJob } from "@/server/admin-actions";
import { setArchived } from "@/server/scene-actions";
import { requireStaffDesk } from "@/server/session";

type Params = { id: string };

export const metadata: Metadata = { title: "Scene admin" };

export default async function AdminScenePage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireStaffDesk();
  const { id } = await params;
  const query = await searchParams;
  const scene = await prisma.scene.findUnique({
    where: { id },
    include: {
      owner: true,
      picks: { orderBy: { createdAt: "desc" }, include: { picker: { select: { name: true } } } },
      filings: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!scene) notFound();
  const owners = await prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
  return (
    <main id="main" className="wrap-wide page">
      <p className="kicker">Scene</p>
      <h1>{scene.title}</h1>
      <Banner saved={query.saved} error={query.error} />
      <SceneStage
        aim={scene.aim}
        lineA={scene.lineA}
        lineB={scene.lineB}
        filing={scene.filing}
        latestPick={scene.picks[0]?.choice}
        sceneKey={scene.key}
      />
      <p>
        Learner {scene.owner.name} · {scene.archived ? "Archived" : "Open"}
        {scene.filedAt ? ` · Filed ${formatWhen(scene.filedAt)}` : ""}
      </p>
      <div className="actions">
        <Link className="btn btn-ghost" href={`/scenes/${scene.id}`}>
          Practice view
        </Link>
        <form action={enqueueAimJob}>
          <input type="hidden" name="sceneId" value={scene.id} />
          <input type="hidden" name="scope" value="one" />
          <input type="hidden" name="from" value="scene" />
          <button className="btn" type="submit">
            Queue AIM_FILE for this scene
          </button>
        </form>
        <form action={setArchived}>
          <input type="hidden" name="id" value={scene.id} />
          <input type="hidden" name="from" value="admin" />
          <input type="hidden" name="archived" value={scene.archived ? "false" : "true"} />
          <button className="btn btn-ghost" type="submit">
            {scene.archived ? "Restore" : "Archive"}
          </button>
        </form>
      </div>
      <h2>Edit</h2>
      <SceneForm
        from="admin"
        canAssign
        owners={owners}
        scene={{
          id: scene.id,
          title: scene.title,
          aim: scene.aim,
          lineA: scene.lineA,
          lineB: scene.lineB,
          key: scene.key,
          ownerId: scene.ownerId,
        }}
      />
      <h2>Picks</h2>
      <ul className="stack-list">
        {scene.picks.map((pick) => (
          <li className="paper" key={pick.id}>
            {pick.choice} · {pick.picker?.name || "Former account"} · {formatWhen(pick.createdAt)}
          </li>
        ))}
      </ul>
      <h2>Filings</h2>
      <ul className="stack-list">
        {scene.filings.map((filing) => (
          <li className="paper" key={filing.id}>
            {filing.line} · {formatWhen(filing.createdAt)}
          </li>
        ))}
      </ul>
    </main>
  );
}
