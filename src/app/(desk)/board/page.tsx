import type { Metadata } from "next";
import Link from "next/link";
import { SceneStage } from "@/components/scene-stage";
import { prisma } from "@/lib/db";
import { MATCH_LINE, MISS_LINE } from "@/lib/scene";
import { sceneEnabled } from "@/lib/settings";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Board" };

export default async function BoardPage() {
  const user = await requireUser();
  const where = can(user, "scenes.read.all") ? { archived: false } : { ownerId: user.id, archived: false };
  const [scenes, enabled, notices] = await Promise.all([
    prisma.scene.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: { picks: { orderBy: { createdAt: "desc" }, take: 1 } },
    }),
    sceneEnabled(),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
  ]);
  const matched = scenes.filter((scene) => scene.filing === MATCH_LINE).length;
  const missed = scenes.filter((scene) => scene.filing === MISS_LINE).length;

  return (
    <main id="main" className="wrap-wide page">
      <p className="kicker">Board</p>
      <h1>Good to see you, {user.name}</h1>
      <p className="lede">
        {matched} open scene{matched === 1 ? "" : "s"} currently show &quot;{MATCH_LINE}&quot; {missed} show &quot;{MISS_LINE}&quot; You have {notices} unread notice{notices === 1 ? "" : "s"}.
      </p>
      {enabled ? (
        <p>sceneEnabled is on. AIM_FILE will write a sentence for each open scene that has a pick.</p>
      ) : (
        <p className="alert">sceneEnabled is off. AIM_FILE will not write a filing until an admin or a member of staff turns the flag on.</p>
      )}
      <div className="actions">
        <Link className="btn" href="/scenes/new">
          New scene
        </Link>
        <Link className="btn btn-ghost" href="/guide">
          Read the guide
        </Link>
      </div>
      {scenes.length === 0 ? <p>No open scenes yet. Add an aim and two workplace lines.</p> : null}
      {scenes.map((scene) => (
        <Link key={scene.id} href={`/scenes/${scene.id}`} style={{ textDecoration: "none" }}>
          <SceneStage
            title={scene.title}
            aim={scene.aim}
            lineA={scene.lineA}
            lineB={scene.lineB}
            filing={scene.filing}
            latestPick={scene.picks[0]?.choice}
          />
        </Link>
      ))}
    </main>
  );
}
