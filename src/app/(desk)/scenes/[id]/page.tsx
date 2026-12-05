import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Banner } from "@/components/banner";
import { SceneStage } from "@/components/scene-stage";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { can } from "@/lib/permissions";
import { chooseLine, setArchived } from "@/server/scene-actions";
import { requireUser } from "@/server/session";

type Params = { id: string };

export const metadata: Metadata = { title: "Scene" };

export default async function ScenePage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const scene = await prisma.scene.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true } },
      picks: { orderBy: { createdAt: "desc" }, take: 8, include: { picker: { select: { name: true } } } },
      filings: { orderBy: { createdAt: "desc" }, take: 8 },
    },
  });
  if (!scene) notFound();
  const allowed = scene.ownerId === user.id || can(user, "scenes.read.all");
  if (!allowed) redirect("/forbidden");
  const canWrite = scene.ownerId === user.id || can(user, "scenes.write.all");
  const showKey = can(user, "scenes.read.all");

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
        sceneKey={showKey ? scene.key : undefined}
      >
        {canWrite && !scene.archived ? (
          <form className="pick-row" action={chooseLine}>
            <input type="hidden" name="sceneId" value={scene.id} />
            <button className="btn btn-slate" type="submit" name="choice" value="A">
              Pick A
            </button>
            <button className="btn btn-slate" type="submit" name="choice" value="B">
              Pick B
            </button>
          </form>
        ) : null}
      </SceneStage>
      <p>
        Learner: {scene.owner.name}
        {scene.archived ? " · Archived" : ""}
        {scene.filedAt ? ` · Filed ${formatWhen(scene.filedAt)}` : ""}
      </p>
      <div className="actions">
        {canWrite ? (
          <Link className="btn btn-ghost" href={`/scenes/${scene.id}/edit`}>
            Edit
          </Link>
        ) : null}
        {canWrite ? (
          <form action={setArchived}>
            <input type="hidden" name="id" value={scene.id} />
            <input type="hidden" name="archived" value={scene.archived ? "false" : "true"} />
            <button className="btn btn-ghost" type="submit">
              {scene.archived ? "Restore" : "Archive"}
            </button>
          </form>
        ) : null}
      </div>
      <div className="grid-2">
        <section>
          <h2>Picks</h2>
          {scene.picks.length === 0 ? <p>No pick yet.</p> : null}
          <ul className="stack-list">
            {scene.picks.map((pick) => (
              <li className="paper" key={pick.id}>
                <strong>{pick.choice}</strong> · {pick.picker?.name || "Former account"} · {formatWhen(pick.createdAt)}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Filings</h2>
          {scene.filings.length === 0 ? <p>AIM_FILE has not written a sentence for this scene.</p> : null}
          <ul className="stack-list">
            {scene.filings.map((filing) => (
              <li className="paper" key={filing.id}>
                {filing.line}
                <br />
                <span className="muted">{formatWhen(filing.createdAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
