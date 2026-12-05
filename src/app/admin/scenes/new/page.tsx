import type { Metadata } from "next";
import { SceneForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New scene" };

export default async function AdminNewScenePage() {
  await requirePermission("scenes.write.all");
  const owners = await prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
  return (
    <main id="main" className="wrap page">
      <p className="kicker">New scene</p>
      <h1>Add a scene for a learner</h1>
      <SceneForm owners={owners} canAssign from="admin" />
    </main>
  );
}
