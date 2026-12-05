import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { filingFor, isLineKey } from "@/lib/scene";
import { sceneEnabled } from "@/lib/settings";

export function parseAimPayload(payload: string) {
  let parsed: unknown;
  try {
    parsed = JSON.parse(payload);
  } catch {
    throw new Error("Job payload is not valid JSON.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Job payload must be an object.");
  }
  const raw = parsed as { sceneId?: unknown };
  if (raw.sceneId == null || raw.sceneId === "") return { sceneId: undefined };
  if (typeof raw.sceneId !== "string" || raw.sceneId.length < 8) {
    throw new Error("sceneId is not a scene id.");
  }
  return { sceneId: raw.sceneId };
}

export async function applyAimFile(sceneId: string | undefined, actorId: string | null) {
  const scenes = await prisma.scene.findMany({
    where: sceneId ? { id: sceneId } : { archived: false },
    include: {
      owner: true,
      picks: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { createdAt: "asc" },
  });

  if (sceneId && scenes.length === 0) {
    throw new Error("sceneId does not match a scene.");
  }

  const enabled = await sceneEnabled();
  if (!enabled) {
    return `sceneEnabled is off. AIM_FILE saw ${scenes.length} scene(s). No filing was written.`;
  }

  let filed = 0;
  let skipped = 0;
  let notices = 0;
  const filedAt = new Date();

  for (const scene of scenes) {
    const latest = scene.picks[0];
    if (!latest) {
      skipped += 1;
      continue;
    }
    if (!isLineKey(scene.key) || !isLineKey(latest.choice)) {
      throw new Error("A scene key and a pick must each be A or B.");
    }
    const line = filingFor(latest.choice, scene.key);
    await prisma.$transaction([
      prisma.sceneFiling.create({ data: { sceneId: scene.id, line } }),
      prisma.scene.update({
        where: { id: scene.id },
        data: { filing: line, filedAt },
      }),
    ]);
    filed += 1;

    if (scene.owner.active && scene.owner.notifyOnScene) {
      await prisma.notification.create({
        data: {
          userId: scene.ownerId,
          title: "Scene filing",
          body: line,
        },
      });
      notices += 1;
    }
  }

  await writeAudit(actorId, "scene.file", "Job", null, `AIM_FILE filed ${filed} scene(s).`);

  return `AIM_FILE filed ${filed} scene(s) because sceneEnabled is on. Skipped ${skipped} scene(s) with no pick. Wrote ${notices} notice(s).`;
}

export async function enqueueAimFile(sceneId: string | undefined, createdById: string) {
  const pending = await prisma.job.findMany({
    where: { type: "AIM_FILE", status: "pending" },
    select: { payload: true },
  });
  const target = sceneId ?? "";
  const duplicate = pending.some((job) => {
    try {
      const parsed = JSON.parse(job.payload) as { sceneId?: string };
      return (parsed.sceneId ?? "") === target;
    } catch {
      return false;
    }
  });
  if (duplicate) return null;

  return prisma.job.create({
    data: {
      type: "AIM_FILE",
      payload: JSON.stringify(sceneId ? { sceneId } : {}),
      status: "pending",
      runAt: new Date(),
      createdById,
    },
  });
}

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== "AIM_FILE") {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  const parsed = parseAimPayload(payload);
  return applyAimFile(parsed.sceneId, actorId);
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
