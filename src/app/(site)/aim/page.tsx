import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "The aim",
  description: "An aim on Scene Choice is one workplace sentence that says what the speaker needs to get done.",
};

export default function AimPage() {
  return (
    <main id="main" className="wrap page prose">
      <p className="kicker">Slate column</p>
      <h1>The aim is one sentence</h1>
      <p>The slate column holds the aim and nothing else that the learner has to choose. Write it as a task another person could check.</p>
      <ul>
        <li>Ask a colleague for the date the draft is due.</li>
        <li>Tell the group you will send the meeting notes today.</li>
        <li>Ask whether the standup can start fifteen minutes later.</li>
        <li>Offer to cover the front desk during lunch.</li>
        <li>Ask for a short status update before Friday.</li>
        <li>Ask to use a quiet room for a client call.</li>
      </ul>
      <p>Each of those aims names a person, a time, or a piece of work. &quot;Sound more polished&quot; is not an aim on this desk, because nobody can point at the sentence that finished the task.</p>
      <p>Keep the aim under a few dozen words. End it with a full stop. Do not paste both candidate lines into the slate column. Those lines belong on the clay side.</p>
    </main>
  );
}
