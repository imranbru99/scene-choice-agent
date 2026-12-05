import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Scene Choice is a workplace writing desk. It is not therapy and it does not give clinical, legal, or employment advice.",
};

export default function DisclaimerPage() {
  return (
    <main id="main" className="wrap page prose">
      <p className="kicker">Disclaimer</p>
      <h1>A writing desk, and only that</h1>
      <p>Scene Choice stores an aim and two workplace lines so a person can practice choosing the sentence that does the aim. The filing sentence says whether the pick matched the stored key.</p>
      <p>This product is not therapy. It is not medical care, not a clinical record, and not a substitute for a conversation with a manager, a union representative, or a qualified adviser.</p>
      <p>Sample floor notes are notes written for this install. They are not a claim that a named company bought the desk. Listed prices are not an invoice.</p>
      <p>Workplace lines in the seed, such as asking for a deadline, are examples. They are not instructions for a real dispute, a real client, or a real performance meeting.</p>
    </main>
  );
}
