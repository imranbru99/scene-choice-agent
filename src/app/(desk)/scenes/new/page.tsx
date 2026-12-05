import type { Metadata } from "next";
import { SceneForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "New scene" };

export default async function NewScenePage() {
  const user = await requireUser();
  if (!can(user, "scenes.write.own") && !can(user, "scenes.write.all")) {
    return (
      <main id="main" className="wrap page">
        <h1>You cannot add a scene</h1>
      </main>
    );
  }
  const owners = can(user, "scenes.write.all")
    ? await prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } })
    : [];
  return (
    <main id="main" className="wrap page">
      <p className="kicker">New scene</p>
      <h1>Write an aim and two lines</h1>
      <p>Use ordinary workplace sentences. Store the key as A or B, the line that actually does the aim.</p>
      <SceneForm owners={owners} canAssign={can(user, "scenes.write.all")} />
    </main>
  );
}
