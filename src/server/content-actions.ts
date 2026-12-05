"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { cleanText, localPath } from "@/lib/validators";
import { requirePermission } from "@/server/session";

function sortNumber(value: FormDataEntryValue | null) {
  const parsed = Number.parseInt(String(value || "0"), 10);
  if (Number.isNaN(parsed)) return 0;
  return Math.max(0, Math.min(999, parsed));
}

export async function saveTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const role = cleanText(formData.get("role"), 80);
  const quote = cleanText(formData.get("quote"), 400);
  const published = formData.get("published") === "on";
  const sortOrder = sortNumber(formData.get("sortOrder"));
  if (name.length < 2 || role.length < 2 || quote.length < 12) redirect("/admin/testimonials?error=1");

  if (id) {
    await prisma.testimonial.update({ where: { id }, data: { name, role, quote, published, sortOrder } });
    await writeAudit(actor.id, "testimonial.update", "Testimonial", id, "Updated a floor note.");
  } else {
    const created = await prisma.testimonial.create({ data: { name, role, quote, published, sortOrder } });
    await writeAudit(actor.id, "testimonial.create", "Testimonial", created.id, "Added a floor note.");
  }
  revalidatePath("/");
  revalidatePath("/admin/testimonials");
  redirect("/admin/testimonials?saved=1");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  if (!id) redirect("/admin/testimonials");
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "testimonial.delete", "Testimonial", id, "Removed a floor note.");
  revalidatePath("/");
  redirect("/admin/testimonials?saved=1");
}

export async function savePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const price = cleanText(formData.get("price"), 40);
  const period = cleanText(formData.get("period"), 40);
  const description = cleanText(formData.get("description"), 240);
  const features = cleanText(formData.get("features"), 800);
  const highlighted = formData.get("highlighted") === "on";
  const sortOrder = sortNumber(formData.get("sortOrder"));
  if (name.length < 2 || price.length < 1 || description.length < 8) redirect("/admin/pricing?error=1");

  if (id) {
    await prisma.pricingPlan.update({
      where: { id },
      data: { name, price, period, description, features, highlighted, sortOrder },
    });
    await writeAudit(actor.id, "plan.update", "PricingPlan", id, "Updated a listed price.");
  } else {
    const created = await prisma.pricingPlan.create({
      data: { name, price, period, description, features, highlighted, sortOrder },
    });
    await writeAudit(actor.id, "plan.create", "PricingPlan", created.id, "Added a listed price.");
  }
  revalidatePath("/pricing");
  revalidatePath("/admin/pricing");
  redirect("/admin/pricing?saved=1");
}

export async function deletePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  if (!id) redirect("/admin/pricing");
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "plan.delete", "PricingPlan", id, "Removed a listed price.");
  revalidatePath("/pricing");
  redirect("/admin/pricing?saved=1");
}

export async function saveMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const path = localPath(cleanText(formData.get("path"), 160));
  const mime = cleanText(formData.get("mime"), 80);
  const note = cleanText(formData.get("note"), 240);
  if (name.length < 2 || !path || mime.length < 3) redirect("/admin/media?error=1");

  if (id) {
    await prisma.mediaAsset.update({ where: { id }, data: { name, path, mime, note } });
    await writeAudit(actor.id, "media.update", "MediaAsset", id, "Updated a mark register row.");
  } else {
    const created = await prisma.mediaAsset.create({ data: { name, path, mime, note } });
    await writeAudit(actor.id, "media.create", "MediaAsset", created.id, "Registered a local path.");
  }
  revalidatePath("/admin/media");
  redirect("/admin/media?saved=1");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  if (!id) redirect("/admin/media");
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, "Removed a mark register row.");
  redirect("/admin/media?saved=1");
}
