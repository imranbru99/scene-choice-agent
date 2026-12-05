import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { SceneForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

type Params = { id: string };

export const metadata: Metadata = { title: "Edit scene" };

export default async function EditScenePage({ params }: { params: Promise<Params> }) {
  const user = await requireUser();
  const { id } = await params;
  const scene = await prisma.scene.findUnique({ where: { id } });
  if (!scene) notFound();
  const canWrite = scene.ownerId === user.id || can(user, "scenes.write.all");
  if (!canWrite) redirect("/forbidden");
  const owners = can(user, "scenes.write.all")
    ? await prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } })
    : [];
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Edit</p>
      <h1>{scene.title}</h1>
      <p>Changing the aim, either line, or the key clears the current filing. Earlier filing rows stay in the history.</p>
      <SceneForm
        canAssign={can(user, "scenes.write.all")}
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
    </main>
  );
}
