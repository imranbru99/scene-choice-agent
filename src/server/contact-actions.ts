"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, validEmail } from "@/lib/validators";
import { getSessionUser } from "@/server/session";

export async function sendMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  const trap = cleanText(formData.get("company"), 80);
  if (trap) redirect("/contact?saved=1");

  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const subject = cleanText(formData.get("subject"), 140);
  const message = cleanText(formData.get("message"), 4000);
  if (name.length < 2) return { error: "Enter your name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };
  if (subject.length < 4) return { error: "Enter a subject." };
  if (message.length < 12) return { error: "Write a message of at least a sentence." };

  const user = await getSessionUser();
  await prisma.contactMessage.create({
    data: { name, email, subject, message, userId: user?.id },
  });
  redirect("/contact?saved=1");
}
