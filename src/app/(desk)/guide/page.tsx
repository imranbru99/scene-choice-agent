import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <main id="main" className="wrap page prose">
      <p className="kicker">Guide</p>
      <h1>How to use the board</h1>
      <h2>Write the scene</h2>
      <p>Give it a short title. Write an aim that names the workplace task. Write two sentences a person might actually say at work, such as asking for a deadline. Mark the stored key as A or B.</p>
      <h2>Pick</h2>
      <p>Open the scene. Read the slate aim, then the clay lines. Press Pick A or Pick B. The current filing clears until the next job.</p>
      <h2>Read the sentence</h2>
      <p>When AIM_FILE runs and sceneEnabled is on, the scene shows either &quot;That line matches the aim.&quot; or &quot;The other line matches the aim.&quot;</p>
      <h2>Who runs the job</h2>
      <p>Learners do not run the queue. An admin or a member of staff uses the Jobs screen, or someone with the project folder runs npm run jobs.</p>
      <p>
        <Link href="/scenes/new">Write a scene</Link>
      </p>
    </main>
  );
}
