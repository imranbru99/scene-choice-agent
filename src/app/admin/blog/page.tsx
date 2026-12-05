import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Journal admin" };

export default async function AdminBlogPage() {
  await requirePermission("blog.write");
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Journal</p>
      <h1>Posts</h1>
      <div className="actions">
        <Link className="btn" href="/admin/blog/new">
          New post
        </Link>
      </div>
      <ul className="stack-list">
        {posts.map((post) => (
          <li className="paper" key={post.id}>
            <h2>
              <Link href={`/admin/blog/${post.id}`}>{post.title}</Link>
            </h2>
            <p>
              {post.published ? "Published" : "Draft"} · {post.authorName} · {formatWhen(post.updatedAt)}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
