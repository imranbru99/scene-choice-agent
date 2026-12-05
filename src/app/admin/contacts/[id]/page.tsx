import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

type Params = { id: string };

export const metadata: Metadata = { title: "Message" };

export default async function ContactPage({ params }: { params: Promise<Params> }) {
  await requirePermission("messages.read");
  const { id } = await params;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  return (
    <main id="main" className="wrap page prose">
      <p className="kicker">{formatWhen(message.createdAt)}</p>
      <h1>{message.subject}</h1>
      <p>
        {message.name} · <a href={`mailto:${message.email}`}>{message.email}</a>
      </p>
      <p>{message.message}</p>
      <p>
        <Link href="/admin/contacts">Back to messages</Link>
      </p>
    </main>
  );
}
