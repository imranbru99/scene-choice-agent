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

  const filings = await prisma.sceneFiling.findMany({
    where: all ? {} : { scene: { ownerId: user.id } },
    orderBy: { createdAt: "asc" },
    include: { scene: { select: { title: true } } },
  });
  const header = ["scene", "line", "createdAt"];
  const rows = filings.map((filing) => [filing.scene.title, filing.line, formatWhen(filing.createdAt)]);

  return new NextResponse(toCsv([header, ...rows]), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="scene-choice-filings.csv"',
    },
  });
}
