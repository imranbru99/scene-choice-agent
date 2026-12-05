import type { Metadata } from "next";
import Link from "next/link";
import { Banner } from "@/components/banner";
import { ProfileForm } from "@/components/forms";
import { roleLabel } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Profile</p>
      <h1>{user.name}</h1>
      <p>
        {user.email} · {roleLabel(user.role)}
      </p>
      <Banner saved={query.saved} />
      <ProfileForm user={user} />
      <p>
        <Link href="/preferences">Notice preferences</Link>
      </p>
    </main>
  );
}
