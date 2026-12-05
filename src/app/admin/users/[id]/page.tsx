import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Banner } from "@/components/banner";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

type Params = { id: string };

export const metadata: Metadata = { title: "Account" };

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) notFound();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Account</p>
      <h1>{user.name}</h1>
      <Banner saved={query.saved} error={query.error} />
      <UserForm
        actorRole={actor.role}
        roles={roles.map((role) => ({ id: role.id, name: role.name }))}
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          address: user.address,
          roleId: user.roleId,
          roleName: user.role.name,
          active: user.active,
          notifyOnScene: user.notifyOnScene,
        }}
      />
      {actor.role === "ADMIN" ? (
        <form className="paper" action={deleteUser}>
          <h2>Delete this account</h2>
          <p>Scenes owned by this account are removed with it. Staff cannot submit this form. The action checks the role again on the server.</p>
          <input type="hidden" name="id" value={user.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            <span>I understand this removes the account</span>
          </label>
          <button className="btn btn-danger" type="submit">
            Delete account
          </button>
        </form>
      ) : (
        <p>Staff cannot delete accounts.</p>
      )}
    </main>
  );
}
