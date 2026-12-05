import type { Metadata } from "next";
import { Banner } from "@/components/banner";
import { prisma } from "@/lib/db";
import { deleteMedia, saveMedia } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Mark register" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "asc" } });
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Marks</p>
      <h1>Local path register</h1>
      <p>This register records a path that already exists on the site. There is no file upload.</p>
      <Banner saved={query.saved} />
      {query.error ? <p className="alert">Use a local path such as /icon, a name, and a mime type.</p> : null}
      {assets.map((asset) => (
        <form className="paper stack-form" key={asset.id} action={saveMedia}>
          <input type="hidden" name="id" value={asset.id} />
          <label className="field">
            <span>Name</span>
            <input name="name" defaultValue={asset.name} required />
          </label>
          <label className="field">
            <span>Path</span>
            <input name="path" defaultValue={asset.path} required />
          </label>
          <label className="field">
            <span>Mime</span>
            <input name="mime" defaultValue={asset.mime} required />
          </label>
          <label className="field">
            <span>Note</span>
            <textarea name="note" defaultValue={asset.note} />
          </label>
          <button className="btn" type="submit">
            Save row
          </button>
        </form>
      ))}
      {assets.map((asset) => (
        <form action={deleteMedia} key={`del-${asset.id}`}>
          <input type="hidden" name="id" value={asset.id} />
          <button className="btn btn-danger" type="submit">
            Remove {asset.name}
          </button>
        </form>
      ))}
      <h2>Register a path</h2>
      <form className="paper stack-form" action={saveMedia}>
        <label className="field">
          <span>Name</span>
          <input name="name" required />
        </label>
        <label className="field">
          <span>Path</span>
          <input name="path" required placeholder="/sample" />
        </label>
        <label className="field">
          <span>Mime</span>
          <input name="mime" required placeholder="text/html" />
        </label>
        <label className="field">
          <span>Note</span>
          <textarea name="note" />
        </label>
        <button className="btn" type="submit">
          Register
        </button>
      </form>
    </main>
  );
}
