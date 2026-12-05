import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "How it works",
  description: "Write an aim, add two workplace lines, store A or B, let a learner pick, then run AIM_FILE.",
};

export default function HowPage() {
  return (
    <main id="main" className="wrap page prose">
      <p className="kicker">How it works</p>
      <h1>From aim to filing sentence</h1>
      <h2>1. Write the aim</h2>
      <p>The aim is one sentence that names a workplace task. &quot;Ask a colleague for the date the draft is due.&quot; is an aim. A mood, a slogan, or a single word is not.</p>
      <h2>2. Write two lines</h2>
      <p>Line A and line B are ordinary sentences you could send at work. One of them does the aim. The other belongs in an office and does not do the aim. Asking for a deadline is the kind of line the desk expects.</p>
      <h2>3. Store the key</h2>
      <p>Choose A or B. That letter is the line that matches the aim. The practice view shows the aim and the two lines. It does not print the key.</p>
      <h2>4. Pick</h2>
      <p>The learner presses Pick A or Pick B. The desk stores the letter and clears any filing already on the scene.</p>
      <h2>5. Run AIM_FILE</h2>
      <p>
        An admin or a member of staff queues the job and presses Run due jobs, or someone on the machine runs <code>npm run jobs</code>. If sceneEnabled is on and the pick equals the key, the filing is &quot;That line matches the aim.&quot; Otherwise the filing is &quot;The other line matches the aim.&quot;
      </p>
      <p>
        <Link href="/match">Read the match page</Link> for the two sentences on their own.
      </p>
    </main>
  );
}
