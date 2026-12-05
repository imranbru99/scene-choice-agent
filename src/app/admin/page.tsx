import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { sceneEnabled } from "@/lib/settings";
import { requireStaffDesk } from "@/server/session";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminHome() {
  const user = await requireStaffDesk();
  const [scenes, picks, filings, users, jobs, messages, posts] = await Promise.all([
    prisma.scene.count(),
    prisma.scenePick.count(),
    prisma.sceneFiling.count(),
    prisma.user.count(),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.contactMessage.count(),
    prisma.blogPost.count(),
  ]);
  const enabled = await sceneEnabled();
  const links = [
    ["/admin/scenes", `Scenes (${scenes})`],
    ["/admin/picks", `Picks (${picks})`],
    ["/admin/filings", `Filings (${filings})`],
    ["/admin/users", `Accounts (${users})`],
    ["/admin/roles", "Roles"],
    ["/admin/permissions", "Permissions"],
    ["/admin/jobs", `Jobs (${jobs} waiting)`],
    ["/admin/blog", `Journal (${posts})`],
    ["/admin/contacts", `Messages (${messages})`],
    ["/admin/notices", "Notices"],
    ["/admin/settings", "Settings"],
    ["/admin/audit", "Audit"],
    ["/admin/testimonials", "Floor notes"],
    ["/admin/pricing", "Listed prices"],
    ["/admin/media", "Mark register"],
    ["/admin/export", "CSV"],
  ];
  return (
    <main id="main" className="wrap-wide page">
      <p className="kicker">Admin</p>
      <h1>{user.name}</h1>
      <p className="lede">
        sceneEnabled is {enabled ? "on" : "off"}. Staff can prepare scenes and run AIM_FILE. Only an admin can edit roles or delete an account.
      </p>
      <div className="grid-3">
        {links.map(([href, label]) => (
          <Link className="paper" key={href} href={href}>
            {label}
          </Link>
        ))}
      </div>
    </main>
  );
}
