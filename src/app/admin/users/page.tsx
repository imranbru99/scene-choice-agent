import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Accounts" };

export default async function UsersPage() {
  await requirePermission("users.read");
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    include: { role: true, _count: { select: { scenes: true } } },
  });
  return (
    <main id="main" className="wrap-wide page">
      <p className="kicker">Accounts</p>
      <h1>People on the desk</h1>
      <div className="actions">
        <Link className="btn" href="/admin/users/new">
          New account
        </Link>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Scenes</th>
              <th>Active</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <Link href={`/admin/users/${user.id}`}>{user.name}</Link>
                </td>
                <td>{user.email}</td>
                <td>{user.role.name}</td>
                <td>{user._count.scenes}</td>
                <td>{user.active ? "Yes" : "No"}</td>
                <td>{formatWhen(user.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
