import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireStaffDesk } from "@/server/session";

export const metadata: Metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requireStaffDesk();
  const permissions = await prisma.permission.findMany({
    orderBy: { key: "asc" },
    include: { roles: { include: { role: true } } },
  });
  return (
    <main id="main" className="wrap-wide page">
      <p className="kicker">Permissions</p>
      <h1>What each role may do</h1>
      <p>The seed withholds users.delete and roles.write from staff. Delete account and save role also check that the signed-in role is ADMIN, so a staff request is refused on the server.</p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Key</th>
              <th>Name</th>
              <th>Roles</th>
            </tr>
          </thead>
          <tbody>
            {permissions.map((permission) => (
              <tr key={permission.id}>
                <td>{permission.key}</td>
                <td>
                  {permission.name}
                  <br />
                  <span className="muted">{permission.description}</span>
                </td>
                <td>{permission.roles.map((row) => row.role.name).sort().join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
