import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "All notices" };

export default async function AdminNoticesPage() {
  await requirePermission("notices.read");
  const notices = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { user: { select: { name: true, email: true } } },
  });
  return (
    <main id="main" className="wrap-wide page">
      <p className="kicker">Notices</p>
      <h1>Notices across accounts</h1>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Account</th>
              <th>Title</th>
              <th>Body</th>
              <th>Read</th>
              <th>When</th>
            </tr>
          </thead>
          <tbody>
            {notices.map((notice) => (
              <tr key={notice.id}>
                <td>
                  {notice.user.name}
                  <br />
                  <span className="muted">{notice.user.email}</span>
                </td>
                <td>{notice.title}</td>
                <td>{notice.body}</td>
                <td>{notice.read ? "Yes" : "No"}</td>
                <td>{formatWhen(notice.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
