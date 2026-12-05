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

  const scenes = await prisma.scene.findMany({
    where: all ? {} : { ownerId: user.id },
    orderBy: { createdAt: "asc" },
    include: {
      owner: { select: { email: true, name: true } },
      picks: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  const header = all
    ? ["title", "owner", "email", "aim", "lineA", "lineB", "key", "latestPick", "filing", "filedAt", "archived"]
    : ["title", "aim", "lineA", "lineB", "latestPick", "filing", "filedAt", "archived"];
  const rows = scenes.map((scene) =>
    all
      ? [
          scene.title,
          scene.owner.name,
          scene.owner.email,
          scene.aim,
          scene.lineA,
          scene.lineB,
          scene.key,
          scene.picks[0]?.choice || "",
          scene.filing,
          scene.filedAt ? formatWhen(scene.filedAt) : "",
          scene.archived,
        ]
      : [
          scene.title,
          scene.aim,
          scene.lineA,
          scene.lineB,
          scene.picks[0]?.choice || "",
          scene.filing,
          scene.filedAt ? formatWhen(scene.filedAt) : "",
          scene.archived,
        ],
  );

  return new NextResponse(toCsv([header, ...rows]), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="scene-choice-scenes.csv"',
    },
  });
}
