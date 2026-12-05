import type { Metadata } from "next";
import { PostForm } from "@/components/forms";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New post" };

export default async function NewPostPage() {
  const actor = await requirePermission("blog.write");
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Journal</p>
      <h1>New post</h1>
      <PostForm post={{ id: "", title: "", slug: "", excerpt: "", content: "", authorName: actor.name, published: false }} />
    </main>
  );
}
