import type { Metadata } from "next";
import Link from "next/link";
import { Banner } from "@/components/banner";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { sceneEnabled } from "@/lib/settings";
import { enqueueAimJob, processJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; processed?: string; completed?: string; failed?: string }>;
}) {
  await requirePermission("jobs.read");
  const query = await searchParams;
  const [jobs, enabled, scenes] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { createdBy: { select: { name: true } } } }),
    sceneEnabled(),
    prisma.scene.findMany({ where: { archived: false }, orderBy: { title: "asc" }, select: { id: true, title: true } }),
  ]);
  return (
    <main id="main" className="wrap-wide page">
      <p className="kicker">Jobs</p>
      <h1>AIM_FILE</h1>
      <p>
        sceneEnabled is {enabled ? "on" : "off"}. The same queue runs from this button and from <code>npm run jobs</code>.
      </p>
      <Banner saved={query.error ? undefined : query.saved} error={query.error} />
      {query.processed ? (
        <p className="notice">
          Processed {query.processed}. Completed {query.completed}. Failed {query.failed}.
        </p>
      ) : null}
      <div className="grid-2">
        <form className="paper stack-form" action={processJobs}>
          <h2>Run due jobs</h2>
          <p>This is the admin button. It processes every pending job whose time has arrived.</p>
          <button className="btn" type="submit">
            Run due jobs
          </button>
        </form>
        <form className="paper stack-form" action={enqueueAimJob}>
          <h2>Queue a filing pass</h2>
          <label className="field">
            <span>Scope</span>
            <select name="scope" defaultValue="all">
              <option value="all">Every open scene</option>
              <option value="one">One scene</option>
            </select>
          </label>
          <label className="field">
            <span>Scene, if you chose one</span>
            <select name="sceneId" defaultValue="">
              <option value="">All open scenes</option>
              {scenes.map((scene) => (
                <option key={scene.id} value={scene.id}>
                  {scene.title}
                </option>
              ))}
            </select>
          </label>
          <button className="btn btn-slate" type="submit">
            Queue AIM_FILE
          </button>
        </form>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Status</th>
              <th>When</th>
              <th>By</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/admin/jobs/${job.id}`}>{job.type}</Link>
                </td>
                <td>{job.status}</td>
                <td>{formatWhen(job.createdAt)}</td>
                <td>{job.createdBy?.name || "System"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
