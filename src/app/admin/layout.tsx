import type { Metadata } from "next";
import { headers } from "next/headers";
import { AdminShell } from "@/components/shells";
import { requireStaffDesk } from "@/server/session";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaffDesk();
  const path = (await headers()).get("x-pathname") || "/admin";
  return (
    <AdminShell user={user} path={path}>
      {children}
    </AdminShell>
  );
}
