import type { Metadata } from "next";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New account" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Accounts</p>
      <h1>New account</h1>
      {actor.role === "ADMIN" ? (
        <p>Choose ADMIN, STAFF, or USER.</p>
      ) : (
        <p>Staff can create a learner account. Staff cannot assign another role.</p>
      )}
      <UserForm actorRole={actor.role} roles={roles.map((role) => ({ id: role.id, name: role.name }))} />
    </main>
  );
}
