import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Workplace lines",
  description: "Line A and line B are ordinary workplace sentences, such as asking for a deadline or offering to cover a desk.",
};

const pairs = [
  ["Could you tell me the deadline for the draft?", "Asks for a date. This kind of line is the heart of the desk."],
  ["I will send the meeting notes this afternoon.", "Confirms a follow-up the group is waiting on."],
  ["Could we start the standup fifteen minutes later tomorrow?", "Asks to move a standing meeting."],
  ["I can cover the front desk from noon until one.", "Offers a specific cover window."],
  ["Could you send a short status update before Friday?", "Asks for a status, with a day attached."],
  ["May I use a quiet room for the client call at three?", "Asks for a room for a named call."],
];

export default function LinesPage() {
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Clay column</p>
      <h1>Ordinary workplace sentences</h1>
      <p className="lede">
        A line is something you could say in a corridor or type in a short note. The other line in a pair is also ordinary. It just does not do the aim. A sentence about a coffee machine, a parking bay, or the lobby plants can sit beside a real request.
      </p>
      <ul className="stack-list">
        {pairs.map(([line, note]) => (
          <li className="paper" key={line}>
            <h2>{line}</h2>
            <p>{note}</p>
          </li>
        ))}
      </ul>
      <p>Do not write lines that insult a colleague, invent a private fact, or pretend to be a record from a clinic. The desk is for workplace wording.</p>
    </main>
  );
}
