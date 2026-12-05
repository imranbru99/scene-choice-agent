"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueAimFile, processDueJobs } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, slugify, validEmail } from "@/lib/validators";
import { requirePermission, requireUser } from "@/server/session";

function bounce(path: string): never {
  redirect(path);
}

export async function saveUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("users.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 160);
  const requestedRoleId = String(formData.get("roleId") || "");
  const active = formData.get("active") === "on";
  const notifyOnScene = formData.get("notifyOnScene") === "on";
  const password = String(formData.get("password") || "");

  if (name.length < 2) return { error: "Enter a name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };
  if (password && (password.length < 8 || password.length > 72)) {
    return { error: "Use a password of 8 to 72 characters." };
  }

  const roles = await prisma.role.findMany();
  const roleIds = new Set(roles.map((role) => role.id));
  const userRole = roles.find((role) => role.name === "USER");

  if (id) {
    const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
    if (!existing) return { error: "That account is not on the desk." };
    if (actor.role !== "ADMIN" && existing.role.name === "ADMIN") redirect("/forbidden");

    let roleId = existing.roleId;
    if (requestedRoleId && requestedRoleId !== existing.roleId) {
      if (actor.role !== "ADMIN") redirect("/forbidden");
      if (!roleIds.has(requestedRoleId)) return { error: "Choose a role." };
      roleId = requestedRoleId;
    }

    const nextRole = roles.find((role) => role.id === roleId);
    if (existing.role.name === "ADMIN" && (nextRole?.name !== "ADMIN" || !active)) {
      const admins = await prisma.user.count({
        where: { role: { name: "ADMIN" }, active: true, NOT: { id } },
      });
      if (admins < 1) return { error: "Keep at least one active admin." };
    }

    const clash = await prisma.user.findFirst({ where: { email, NOT: { id } } });
    if (clash) return { error: "That email is already in use." };

    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        address,
        active,
        notifyOnScene,
        roleId,
        ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      },
    });
    await writeAudit(actor.id, "user.update", "User", id, `Updated ${email}.`);
    revalidatePath("/admin/users");
    bounce(`/admin/users/${id}?saved=1`);
  }

  if (password.length < 8 || password.length > 72) return { error: "Set a password of 8 to 72 characters." };
  let roleId = userRole?.id || "";
  if (actor.role === "ADMIN") {
    if (!requestedRoleId || !roleIds.has(requestedRoleId)) return { error: "Choose a role." };
    roleId = requestedRoleId;
  } else if (requestedRoleId && userRole && requestedRoleId !== userRole.id) {
    redirect("/forbidden");
  }
  if (!roleId) return { error: "The learner role is missing." };
  const clash = await prisma.user.findUnique({ where: { email } });
  if (clash) return { error: "That email is already in use." };

  const created = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      address,
      active,
      notifyOnScene,
      roleId,
      passwordHash: await bcrypt.hash(password, 10),
    },
  });
  await writeAudit(actor.id, "user.create", "User", created.id, `Created ${email}.`);
  revalidatePath("/admin/users");
  bounce(`/admin/users/${created.id}?saved=1`);
}

export async function deleteUser(formData: FormData) {
  const actor = await requireUser();
  if (actor.role !== "ADMIN") redirect("/forbidden");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/admin/users/${id}?error=confirm`);
  if (actor.id === id) redirect(`/admin/users/${id}?error=self`);
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) redirect("/admin/users");
  if (target.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true } });
    if (admins <= 1) redirect(`/admin/users/${id}?error=last-admin`);
  }
  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "user.delete", "User", id, `Deleted ${target.email}.`);
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}

export async function saveRole(formData: FormData) {
  const actor = await requireUser();
  if (actor.role !== "ADMIN") redirect("/forbidden");
  const id = String(formData.get("id") || "");
  const description = cleanText(formData.get("description"), 400);
  const permissionIds = formData.getAll("permissionId").map((value) => String(value));
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) redirect("/admin/roles");
  if (description.length < 8) redirect(`/admin/roles/${id}?error=description`);

  const permissions = await prisma.permission.findMany({ where: { id: { in: permissionIds } } });
  await prisma.rolePermission.deleteMany({ where: { roleId: id } });
  if (permissions.length) {
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
    });
  }
  await prisma.role.update({ where: { id }, data: { description } });
  await writeAudit(actor.id, "role.update", "Role", id, `Updated ${role.name} permissions (${permissions.length}).`);
  revalidatePath(`/admin/roles/${id}`);
  revalidatePath("/admin/roles");
  revalidatePath("/admin/permissions");
  redirect(`/admin/roles/${id}?saved=1`);
}

export async function saveSettings(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const companyName = cleanText(formData.get("companyName"), 80) || "Scene Choice";
  const supportEmail = cleanEmail(formData.get("supportEmail")) || "hello@scenechoice.test";
  const deskName = cleanText(formData.get("deskName"), 80) || "Clay Court desk";
  const enabled = formData.get("sceneEnabled") === "on" ? "true" : "false";
  if (!validEmail(supportEmail)) redirect("/admin/settings?error=email");
  const entries: Array<[string, string]> = [
    ["companyName", companyName],
    ["supportEmail", supportEmail],
    ["deskName", deskName],
    ["sceneEnabled", enabled],
  ];
  for (const [key, value] of entries) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit(actor.id, "settings.update", "Setting", null, `sceneEnabled=${enabled}.`);
  revalidatePath("/");
  revalidatePath("/admin/settings");
  revalidatePath("/board");
  redirect("/admin/settings?saved=1");
}

export async function enqueueAimJob(formData: FormData) {
  const actor = await requirePermission("jobs.process");
  const sceneId = String(formData.get("sceneId") || "").trim();
  const from = String(formData.get("from") || "");
  if (formData.get("scope") === "one" && sceneId.length < 8) redirect("/admin/jobs?error=scene");
  if (sceneId) {
    const scene = await prisma.scene.findUnique({ where: { id: sceneId } });
    if (!scene) redirect("/admin/jobs?error=scene");
  }
  const job = await enqueueAimFile(sceneId || undefined, actor.id);
  await writeAudit(
    actor.id,
    "job.enqueue",
    "Job",
    job?.id ?? null,
    sceneId ? "AIM_FILE for one scene." : "AIM_FILE for every open scene.",
  );
  revalidatePath("/admin/jobs");
  if (!job) {
    redirect(from === "scene" ? `/admin/scenes/${sceneId}?saved=queued` : "/admin/jobs?saved=queued");
  }
  redirect(`/admin/jobs/${job.id}?saved=1`);
}

export async function processJobs() {
  const actor = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "job.process",
    "Job",
    null,
    `Processed ${summary.processed}. Completed ${summary.completed}. Failed ${summary.failed}.`,
  );
  revalidatePath("/admin/jobs");
  revalidatePath("/notices");
  revalidatePath("/scenes");
  revalidatePath("/filings");
  revalidatePath("/board");
  redirect(`/admin/jobs?saved=1&processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`);
}

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  const title = cleanText(formData.get("title"), 140);
  const excerpt = cleanText(formData.get("excerpt"), 280);
  const content = String(formData.get("content") || "").trim();
  const authorName = cleanText(formData.get("authorName"), 80);
  const published = formData.get("published") === "on";
  const slugInput = String(formData.get("slug") || "");
  const slug = slugify(slugInput || title);
  if (title.length < 4) return { error: "Enter a title." };
  if (excerpt.length < 12) return { error: "Enter an excerpt." };
  if (content.length < 40) return { error: "Write the post." };
  if (content.length > 20000) return { error: "The post is too long for this desk." };
  if (authorName.length < 2) return { error: "Enter the author name." };

  const clash = await prisma.blogPost.findFirst({
    where: id ? { slug, NOT: { id } } : { slug },
  });
  if (clash) return { error: "That slug is already used." };

  if (id) {
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) return { error: "That post is not on the desk." };
    await prisma.blogPost.update({
      where: { id },
      data: {
        title,
        excerpt,
        content,
        authorName,
        published,
        slug,
        publishedAt: published && !existing.published ? new Date() : existing.publishedAt,
      },
    });
    await writeAudit(actor.id, "blog.update", "BlogPost", id, `Updated ${slug}.`);
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    revalidatePath("/admin/blog");
    bounce(`/admin/blog/${id}?saved=1`);
  }

  const created = await prisma.blogPost.create({
    data: { title, excerpt, content, authorName, published, slug },
  });
  await writeAudit(actor.id, "blog.create", "BlogPost", created.id, `Created ${slug}.`);
  revalidatePath("/blog");
  revalidatePath("/admin/blog");
  bounce(`/admin/blog/${created.id}?saved=1`);
}

export async function deletePost(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) redirect("/admin/blog");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit(actor.id, "blog.delete", "BlogPost", id, `Removed ${post.slug}.`);
  revalidatePath("/blog");
  revalidatePath(`/blog/${post.slug}`);
  redirect("/admin/blog?saved=1");
}
