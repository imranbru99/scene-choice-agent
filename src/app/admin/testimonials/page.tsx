import type { Metadata } from "next";
import { Banner } from "@/components/banner";
import { prisma } from "@/lib/db";
import { deleteTestimonial, saveTestimonial } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Floor notes" };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const notes = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Floor notes</p>
      <h1>Quotes on the public home page</h1>
      <Banner saved={query.saved} error={query.error ? "1" : undefined} />
      {query.error ? <p className="alert">Enter a name, a role, and a quote of at least a sentence.</p> : null}
      <ul className="stack-list">
        {notes.map((note) => (
          <li key={note.id}>
            <form className="paper stack-form" action={saveTestimonial}>
              <input type="hidden" name="id" value={note.id} />
              <label className="field">
                <span>Name</span>
                <input name="name" defaultValue={note.name} required />
              </label>
              <label className="field">
                <span>Role</span>
                <input name="role" defaultValue={note.role} required />
              </label>
              <label className="field">
                <span>Quote</span>
                <textarea name="quote" defaultValue={note.quote} required />
              </label>
              <label className="field">
                <span>Sort</span>
                <input name="sortOrder" type="number" defaultValue={note.sortOrder} />
              </label>
              <label className="check">
                <input type="checkbox" name="published" defaultChecked={note.published} />
                <span>Published</span>
              </label>
              <button className="btn" type="submit">
                Save note
              </button>
            </form>
            <form action={deleteTestimonial}>
              <input type="hidden" name="id" value={note.id} />
              <button className="btn btn-danger" type="submit">
                Remove
              </button>
            </form>
          </li>
        ))}
      </ul>
      <h2>Add a note</h2>
      <form className="paper stack-form" action={saveTestimonial}>
        <label className="field">
          <span>Name</span>
          <input name="name" required />
        </label>
        <label className="field">
          <span>Role</span>
          <input name="role" required />
        </label>
        <label className="field">
          <span>Quote</span>
          <textarea name="quote" required placeholder="I write the aim on the slate side before the Friday handover." />
        </label>
        <label className="field">
          <span>Sort</span>
          <input name="sortOrder" type="number" defaultValue={notes.length + 1} />
        </label>
        <label className="check">
          <input type="checkbox" name="published" defaultChecked />
          <span>Published</span>
        </label>
        <button className="btn" type="submit">
          Add note
        </button>
      </form>
    </main>
  );
}
