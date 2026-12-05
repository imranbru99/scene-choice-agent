import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Banner } from "@/components/banner";
import { prisma } from "@/lib/db";
import { saveRole } from "@/server/admin-actions";
import { requireStaffDesk } from "@/server/session";

type Params = { id: string };

export const metadata: Metadata = { title: "Role" };

export default async function RolePage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requireStaffDesk();
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const selected = new Set(role.permissions.map((row) => row.permissionId));
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Role</p>
      <h1>{role.name}</h1>
      <Banner saved={query.saved} error={query.error} />
      {actor.role === "ADMIN" ? (
        <form className="stack-form paper" action={saveRole}>
          <input type="hidden" name="id" value={role.id} />
          <label className="field">
            <span>Description</span>
            <textarea name="description" required minLength={8} maxLength={400} defaultValue={role.description} />
          </label>
          <fieldset className="field">
            <legend>Permissions</legend>
            {permissions.map((permission) => (
              <label className="check" key={permission.id}>
                <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={selected.has(permission.id)} />
                <span>
                  <strong>{permission.key}</strong> — {permission.description}
                </span>
              </label>
            ))}
          </fieldset>
          <button className="btn" type="submit">
            Save role
          </button>
        </form>
      ) : (
        <div className="paper">
          <p>{role.description}</p>
          <p>Staff cannot edit this role. The server action checks for an admin before it writes.</p>
          <ul>
            {permissions
              .filter((permission) => selected.has(permission.id))
              .map((permission) => (
                <li key={permission.id}>{permission.key}</li>
              ))}
          </ul>
        </div>
      )}
    </main>
  );
}
