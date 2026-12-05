import type { Metadata } from "next";
import { MATCH_LINE, MISS_LINE } from "@/lib/scene";

export const metadata: Metadata = {
  title: "The filing sentences",
  description: "AIM_FILE writes one of two sentences: That line matches the aim, or The other line matches the aim.",
};

export default function MatchPage() {
  return (
    <main id="main" className="wrap page prose">
      <p className="kicker">Match</p>
      <h1>Two sentences, and only two</h1>
      <p>After a learner picks A or B, AIM_FILE compares the latest pick with the stored key. The job files exactly one of these sentences.</p>
      <article className="paper">
        <h2>{MATCH_LINE}</h2>
        <p>The pick and the key are the same letter. The line the learner chose is the line that does the aim.</p>
      </article>
      <article className="paper">
        <h2>{MISS_LINE}</h2>
        <p>The pick and the key are different letters. The line that does the aim is the one the learner did not choose.</p>
      </article>
      <p>A scene with no pick is skipped. The job does not invent a sentence for it. If sceneEnabled is off, AIM_FILE writes neither sentence.</p>
      <p>The filing is a record of a letter match. It is not a grade of the person, and it is not advice about how to speak in a difficult meeting.</p>
    </main>
  );
}
