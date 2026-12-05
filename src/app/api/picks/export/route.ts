import { NextResponse } from "next/server";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  const all = can(user, "export.scenes") || can(user, "scenes.read.all");
  if (!all && !can(user, "scenes.read.own")) return new NextResponse("Forbidden.", { status: 403 });

  const picks = await prisma.scenePick.findMany({
    where: all ? {} : { scene: { ownerId: user.id } },
    orderBy: { createdAt: "asc" },
    include: { scene: { select: { title: true } }, picker: { select: { name: true, email: true } } },
  });
  const header = ["scene", "choice", "picker", "email", "createdAt"];
  const rows = picks.map((pick) => [
    pick.scene.title,
    pick.choice,
    pick.picker?.name || "",
    pick.picker?.email || "",
    formatWhen(pick.createdAt),
  ]);

  return new NextResponse(toCsv([header, ...rows]), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="scene-choice-picks.csv"',
    },
  });
}
