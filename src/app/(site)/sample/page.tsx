import type { Metadata } from "next";
import { SceneStage } from "@/components/scene-stage";
import { SEEDED_SCENES } from "@/lib/scene";

export const metadata: Metadata = {
  title: "Sample scene",
  description: "A public sample scene about asking for a deadline, with two ordinary workplace lines and no stored key on display.",
};

export default function SamplePage() {
  const first = SEEDED_SCENES[0];
  const second = SEEDED_SCENES[1];
  return (
    <main id="main" className="wrap-wide page">
      <p className="kicker">Sample</p>
      <h1>Ask for the deadline</h1>
      <p className="lede">
        This is the sample scene on a fresh install. The aim asks for a due date. One line does that. The other line talks about a coffee machine. The stored key stays off this public page.
      </p>
      <SceneStage title={first.title} aim={first.aim} lineA={first.lineA} lineB={first.lineB} />
      <section className="wrap prose">
        <h2>A second scene, still without the key</h2>
        <p>
          The install also stores a scene about sending meeting notes. One line says the notes will go out this afternoon. The other line says where the car was parked. A learner who picks the parking line does not match the aim.
        </p>
      </section>
      <SceneStage title={second.title} aim={second.aim} lineA={second.lineA} lineB={second.lineB} />
      <section className="wrap prose">
        <p>
          On the signed-in desk, the seed records one pick that equals the key and one pick that does not. After AIM_FILE, those scenes carry the two filing sentences.
        </p>
      </section>
    </main>
  );
}
