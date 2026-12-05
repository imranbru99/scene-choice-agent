import type { Metadata } from "next";
import { Banner } from "@/components/banner";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { markNoticeRead } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Notices" };

export default async function NoticesPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const notices = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Notices</p>
      <h1>Desk notices</h1>
      <p>AIM_FILE leaves a notice when it files a sentence for a scene you own, if notices are on.</p>
      <Banner saved={query.saved} />
      {notices.some((notice) => !notice.read) ? (
        <form action={markNoticeRead}>
          <input type="hidden" name="id" value="all" />
          <button className="btn btn-ghost" type="submit">
            Mark all read
          </button>
        </form>
      ) : null}
      <ul className="stack-list">
        {notices.map((notice) => (
          <li className="paper" key={notice.id}>
            <h2>{notice.title}</h2>
            <p>{notice.body}</p>
            <p className="muted">
              {formatWhen(notice.createdAt)} · {notice.read ? "Read" : "Unread"}
            </p>
            {notice.read ? null : (
              <form action={markNoticeRead}>
                <input type="hidden" name="id" value={notice.id} />
                <button className="btn btn-ghost" type="submit">
                  Mark read
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
      {notices.length === 0 ? <p>No notices yet.</p> : null}
    </main>
  );
}
