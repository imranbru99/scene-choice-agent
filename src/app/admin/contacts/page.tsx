import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Messages" };

export default async function ContactsPage() {
  await requirePermission("messages.read");
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Messages</p>
      <h1>Contact inbox</h1>
      <ul className="stack-list">
        {messages.map((message) => (
          <li className="paper" key={message.id}>
            <h2>
              <Link href={`/admin/contacts/${message.id}`}>{message.subject}</Link>
            </h2>
            <p>
              {message.name} · {message.email} · {formatWhen(message.createdAt)}
            </p>
          </li>
        ))}
      </ul>
      {messages.length === 0 ? <p>No messages yet.</p> : null}
    </main>
  );
}
