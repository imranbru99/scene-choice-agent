import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner } from "@/components/banner";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

type Params = { id: string };

export const metadata: Metadata = { title: "Job" };

export default async function JobPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const query = await searchParams;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: { select: { name: true } } } });
  if (!job) notFound();
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Job</p>
      <h1>{job.type}</h1>
      <Banner saved={query.saved} />
      <dl className="meta">
        <div>
          <dt>Status</dt>
          <dd>{job.status}</dd>
        </div>
        <div>
          <dt>Attempts</dt>
          <dd>{job.attempts}</dd>
        </div>
        <div>
          <dt>Run at</dt>
          <dd>{formatWhen(job.runAt)}</dd>
        </div>
        <div>
          <dt>Queued by</dt>
          <dd>{job.createdBy?.name || "System"}</dd>
        </div>
      </dl>
      <h2>Payload</h2>
      <pre>{job.payload}</pre>
      <h2>Result</h2>
      <p>{job.result || "No result yet."}</p>
      {job.lastError ? <p className="alert">{job.lastError}</p> : null}
      <p>
        <Link href="/admin/jobs">Back to jobs</Link>
      </p>
    </main>
  );
}
