import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Banner } from "@/components/banner";
import { PostForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { deletePost } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

type Params = { id: string };

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Journal</p>
      <h1>{post.title}</h1>
      <Banner saved={query.saved} />
      <PostForm
        post={{
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          authorName: post.authorName,
          published: post.published,
        }}
      />
      <form action={deletePost}>
        <input type="hidden" name="id" value={post.id} />
        <button className="btn btn-danger" type="submit">
          Delete post
        </button>
      </form>
    </main>
  );
}
