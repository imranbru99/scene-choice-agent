import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Questions",
  description: "Answers about aims, picks, the stored key, AIM_FILE, sceneEnabled, and what Scene Choice does not do.",
};

const questions = [
  ["What is a scene?", "A scene has a title, an aim sentence, line A, line B, and a stored key of A or B. The key is the line that matches the aim."],
  ["What does the learner see?", "The practice view shows the aim on slate and the two lines on clay. It shows the latest pick and the filing sentence after the job runs. It does not show the key."],
  ["What gets filed?", "If the pick equals the key, the sentence is That line matches the aim. Otherwise the sentence is The other line matches the aim."],
  ["When is a sentence written?", "Picking a line stores the letter and clears the current filing. AIM_FILE writes the sentence. Run the job from the admin button or with npm run jobs."],
  ["What is sceneEnabled?", "It is a desk flag. On means AIM_FILE may write filings. Off means the job leaves every filing untouched and says so in the job result."],
  ["Can staff delete a user or change a role?", "No. Those server actions check for an admin. A staff account that posts the form is sent to the forbidden page."],
  ["Is this therapy?", "No. Scene Choice is a workplace writing desk. It does not provide therapy, clinical notes, or care plans."],
  ["Do you email me or take a payment?", "No. Notices stay inside the desk. Prices are listed only. There is no upload button and no live model."],
];

export default function FaqPage() {
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Questions</p>
      <h1>Straight answers</h1>
      {questions.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </main>
  );
}
