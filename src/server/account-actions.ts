"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanText } from "@/lib/validators";
import { requireUser } from "@/server/session";

export async function saveProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = cleanText(formData.get("name"), 80);
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 160);
  const password = String(formData.get("password") || "");
  if (name.length < 2) return { error: "Enter your name." };
  if (password && (password.length < 8 || password.length > 72)) {
    return { error: "Use a password of 8 to 72 characters." };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name,
      phone,
      address,
      ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
    },
  });
  await writeAudit(user.id, "profile.update", "User", user.id, "Updated profile details.");
  revalidatePath("/profile");
  revalidatePath("/board");
  redirect("/profile?saved=1");
}

export async function savePreferences(formData: FormData) {
  const user = await requireUser();
  const notifyOnScene = formData.get("notifyOnScene") === "on";
  await prisma.user.update({ where: { id: user.id }, data: { notifyOnScene } });
  await writeAudit(user.id, "profile.preferences", "User", user.id, `notifyOnScene=${notifyOnScene}.`);
  revalidatePath("/preferences");
  revalidatePath("/notices");
  redirect("/preferences?saved=1");
}

export async function markNoticeRead(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") || "");
  if (id === "all") {
    await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  } else if (id) {
    await prisma.notification.updateMany({ where: { id, userId: user.id }, data: { read: true } });
  }
  revalidatePath("/notices");
  redirect("/notices?saved=1");
}
