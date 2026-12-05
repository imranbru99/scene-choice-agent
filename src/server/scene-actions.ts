"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { sceneSentencesOk } from "@/lib/scene";
import { can } from "@/lib/permissions";
import type { FormState, SessionUser } from "@/lib/types";
import { cleanKey, cleanSentence, cleanText } from "@/lib/validators";
import { requireUser } from "@/server/session";

function canWriteScene(user: SessionUser, ownerId: string) {
  if (ownerId === user.id && (can(user, "scenes.write.own") || can(user, "scenes.write.all"))) return true;
  return can(user, "scenes.write.all");
}

function touch(id?: string) {
  revalidatePath("/board");
  revalidatePath("/scenes");
  revalidatePath("/picks");
  revalidatePath("/filings");
  revalidatePath("/admin");
  revalidatePath("/admin/scenes");
  revalidatePath("/admin/picks");
  revalidatePath("/admin/filings");
  if (id) {
    revalidatePath(`/scenes/${id}`);
    revalidatePath(`/scenes/${id}/edit`);
    revalidatePath(`/admin/scenes/${id}`);
  }
}

function destination(from: string, id: string) {
  return from === "admin" ? `/admin/scenes/${id}?saved=1` : `/scenes/${id}?saved=1`;
}

export async function saveScene(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = String(formData.get("id") || "");
  const title = cleanText(formData.get("title"), 80);
  const aim = cleanSentence(formData.get("aim"));
  const lineA = cleanSentence(formData.get("lineA"));
  const lineB = cleanSentence(formData.get("lineB"));
  const key = cleanKey(formData.get("key"));
  const ownerIdField = String(formData.get("ownerId") || "");
  const from = String(formData.get("from") || "");

  if (title.length < 3) return { error: "Enter a short title for the scene." };
  if (!sceneSentencesOk(aim, lineA, lineB)) {
    return {
      error: "Write an aim and two different workplace sentences. Each one needs at least four words and an ending mark.",
    };
  }
  if (!key) return { error: "Store the key as A or B." };

  if (id) {
    const existing = await prisma.scene.findUnique({ where: { id } });
    if (!existing) return { error: "That scene is not on the desk." };
    if (!canWriteScene(user, existing.ownerId)) redirect("/forbidden");

    let ownerId = existing.ownerId;
    if (ownerIdField && ownerIdField !== existing.ownerId) {
      if (!can(user, "scenes.write.all")) redirect("/forbidden");
      const owner = await prisma.user.findUnique({ where: { id: ownerIdField } });
      if (!owner) return { error: "Choose a learner." };
      ownerId = owner.id;
    }

    const wordingChanged =
      existing.aim !== aim || existing.lineA !== lineA || existing.lineB !== lineB || existing.key !== key;
    await prisma.scene.update({
      where: { id },
      data: {
        title,
        aim,
        lineA,
        lineB,
        key,
        ownerId,
        ...(wordingChanged ? { filing: "", filedAt: null } : {}),
      },
    });
    await writeAudit(user.id, "scene.update", "Scene", id, "Updated a scene. A wording change clears the current filing.");
    touch(id);
    redirect(destination(from, id));
  }

  if (!can(user, "scenes.write.own") && !can(user, "scenes.write.all")) redirect("/forbidden");

  let ownerId = user.id;
  if (can(user, "scenes.write.all")) {
    if (ownerIdField) {
      const owner = await prisma.user.findUnique({ where: { id: ownerIdField } });
      if (!owner) return { error: "Choose a learner." };
      ownerId = owner.id;
    }
  } else if (ownerIdField && ownerIdField !== user.id) {
    redirect("/forbidden");
  }

  const created = await prisma.scene.create({
    data: { title, aim, lineA, lineB, key, ownerId, authorId: user.id },
  });
  await writeAudit(user.id, "scene.create", "Scene", created.id, "Added a scene.");
  touch(created.id);
  redirect(destination(from, created.id));
}

export async function chooseLine(formData: FormData) {
  const user = await requireUser();
  const sceneId = String(formData.get("sceneId") || "");
  const choice = cleanKey(formData.get("choice"));
  if (!choice) redirect(`/scenes/${sceneId}?error=choice`);
  const scene = await prisma.scene.findUnique({ where: { id: sceneId } });
  if (!scene) redirect("/scenes");
  if (!canWriteScene(user, scene.ownerId)) redirect("/forbidden");
  if (scene.archived) redirect(`/scenes/${sceneId}?error=archived`);

  await prisma.scenePick.create({ data: { sceneId, pickerId: user.id, choice } });
  await prisma.scene.update({
    where: { id: sceneId },
    data: { filing: "", filedAt: null },
  });
  await writeAudit(user.id, "scene.pick", "Scene", sceneId, `Recorded pick ${choice}.`);
  touch(sceneId);
  redirect(`/scenes/${sceneId}?saved=1`);
}

export async function setArchived(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") || "");
  const archived = formData.get("archived") === "true";
  const from = String(formData.get("from") || "");
  const scene = await prisma.scene.findUnique({ where: { id } });
  if (!scene) redirect("/scenes");
  if (!canWriteScene(user, scene.ownerId)) redirect("/forbidden");
  await prisma.scene.update({ where: { id }, data: { archived } });
  await writeAudit(user.id, archived ? "scene.archive" : "scene.restore", "Scene", id, archived ? "Archived a scene." : "Restored a scene.");
  touch(id);
  redirect(destination(from, id));
}
