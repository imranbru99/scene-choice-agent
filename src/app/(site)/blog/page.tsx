import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes from Scene Choice on aims, workplace lines, and the two filing sentences.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Journal</p>
      <h1>Notes from the desk</h1>
      <p className="lede">These posts explain how a scene is written and how a pick becomes a filing sentence. They are part of the product, not filler.</p>
      <ul className="stack-list">
        {posts.map((post) => (
          <li className="paper" key={post.id}>
            <p className="kicker">{formatWhen(post.publishedAt)} · {post.authorName}</p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
