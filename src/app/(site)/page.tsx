import type { Metadata } from "next";
import Link from "next/link";
import { SceneStage } from "@/components/scene-stage";
import { prisma } from "@/lib/db";
import { SEEDED_SCENES } from "@/lib/scene";
import { publicBrand } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Aim on the slate, two lines on the clay",
  description:
    "Scene Choice is a workplace writing desk. Read an aim, read line A and line B, and pick the sentence that does the job.",
};

export default async function HomePage() {
  const sample = SEEDED_SCENES[0];
  const [brand, posts, notes, plans] = await Promise.all([
    publicBrand(),
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 3 }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: brand.companyName,
    applicationCategory: "BusinessApplication",
    description: "A workplace desk that stores an aim and two lines, then files whether the learner pick matches the stored key.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="wrap-wide page">
        <p className="kicker">{brand.deskName}</p>
        <h1>Pick the line that does the aim.</h1>
        <p className="lede">
          A scene on {brand.companyName} has one aim sentence and two ordinary workplace lines. The stored key is A or B.
          The learner picks one. When AIM_FILE runs, the desk files a single sentence about that pick.
        </p>
        <div className="actions">
          <Link className="btn" href="/sample">
            Read a sample scene
          </Link>
          <Link className="btn btn-slate" href="/register">
            Open a desk
          </Link>
        </div>
        <SceneStage title={sample.title} aim={sample.aim} lineA={sample.lineA} lineB={sample.lineB} />
      </section>
      <section className="wrap-wide">
        <h2>What the desk files</h2>
        <div className="grid-2">
          <article className="paper">
            <h3>That line matches the aim.</h3>
            <p>AIM_FILE writes this sentence when the latest pick equals the stored key.</p>
          </article>
          <article className="paper">
            <h3>The other line matches the aim.</h3>
            <p>AIM_FILE writes this sentence when the latest pick is the other letter.</p>
          </article>
        </div>
        <p>
          The flag <strong>sceneEnabled</strong> has to be on. If it is off, the job sees the scenes and writes nothing.
          There is no checkout, no outbound email, and no live model on this install.
        </p>
      </section>
      <section className="wrap-wide">
        <h2>Listed prices</h2>
        <div className="grid-3">
          {plans.map((plan) => (
            <article className="paper price" key={plan.id}>
              <h3>{plan.name}</h3>
              <p className="cost">
                {plan.price} <span className="muted">{plan.period}</span>
              </p>
              <p>{plan.description}</p>
            </article>
          ))}
        </div>
        <p>
          <Link href="/pricing">See what each listed price includes.</Link>
        </p>
      </section>
      <section className="wrap-wide">
        <h2>Floor notes</h2>
        <div className="grid-3">
          {notes.map((note) => (
            <blockquote className="paper quote" key={note.id}>
              <p>{note.quote}</p>
              <footer>
                {note.name}, {note.role}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
      <section className="wrap-wide page">
        <h2>From the journal</h2>
        <ul className="stack-list">
          {posts.map((post) => (
            <li key={post.id} className="paper">
              <h3>
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h3>
              <p>{post.excerpt}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
