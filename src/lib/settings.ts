import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function sceneEnabled() {
  return (await getSetting("sceneEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, deskName] = await Promise.all([
    getSetting("companyName", "Scene Choice"),
    getSetting("supportEmail", "hello@scenechoice.test"),
    getSetting("deskName", "Clay Court desk"),
  ]);
  return { companyName, supportEmail, deskName };
}
