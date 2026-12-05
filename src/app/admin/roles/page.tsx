import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireStaffDesk } from "@/server/session";

export const metadata: Metadata = { title: "Roles" };

export default async function RolesPage() {
  const actor = await requireStaffDesk();
  const roles = await prisma.role.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { users: true, permissions: true } } },
  });
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Roles</p>
      <h1>ADMIN, STAFF, and USER</h1>
      {actor.role === "ADMIN" ? (
        <p>You can edit descriptions and permissions. The role names stay fixed.</p>
      ) : (
        <p>Staff can read this list. Staff cannot edit roles. The save action refuses a staff request.</p>
      )}
      <ul className="stack-list">
        {roles.map((role) => (
          <li className="paper" key={role.id}>
            <h2>
              <Link href={`/admin/roles/${role.id}`}>{role.name}</Link>
            </h2>
            <p>{role.description}</p>
            <p className="muted">
              {role._count.users} accounts · {role._count.permissions} permissions
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
