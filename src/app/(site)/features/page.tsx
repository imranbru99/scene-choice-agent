import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Features",
  description: "Two columns, a stored key, a pick, AIM_FILE, the sceneEnabled flag, CSV export, and a dark or light desk.",
};

const items = [
  ["Slate and clay", "Every scene is two columns. The left column is slate and holds the aim. The right column is clay and holds line A and line B."],
  ["Stored key", "The key is the letter A or the letter B. It names the line that matches the aim. Learners pick without the letter printed on the practice view."],
  ["A pick", "The learner presses Pick A or Pick B. The desk stores that letter and clears the current filing so the next job writes a fresh sentence."],
  ["AIM_FILE", "The job reads the latest pick, compares it with the key, and files one sentence. Run it with npm run jobs or the admin button."],
  ["sceneEnabled", "When the flag is on, AIM_FILE writes filings. When it is off, the job reports the scenes it saw and writes nothing."],
  ["CSV", "Download scenes, picks, and filings. Staff and admins see the stored key in the scene export. Learners download their own rows."],
  ["Dark and light", "The desk toggle stores a local preference and paints the same slate and clay columns in either theme."],
  ["Journal", "The public journal explains aims, workplace lines, and the two filing sentences in ordinary language."],
];

export default function FeaturesPage() {
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Features</p>
      <h1>What the desk actually does</h1>
      <p className="lede">Scene Choice stores scenes, picks, and filing sentences. It does not send email, take payment, upload files, or call a live model.</p>
      <div className="grid-2">
        {items.map(([title, body]) => (
          <article className="paper" key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
