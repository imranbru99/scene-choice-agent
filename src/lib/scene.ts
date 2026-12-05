export const LINE_A = "A";
export const LINE_B = "B";

export const MATCH_LINE = "That line matches the aim.";
export const MISS_LINE = "The other line matches the aim.";

export type LineKey = "A" | "B";

export function isLineKey(value: string): value is LineKey {
  return value === LINE_A || value === LINE_B;
}

export function filingFor(choice: string, key: string) {
  if (!isLineKey(choice) || !isLineKey(key)) {
    throw new Error("A pick and a key must each be A or B.");
  }
  return choice === key ? MATCH_LINE : MISS_LINE;
}

export function workplaceSentence(value: string) {
  if (value.length < 12 || value.length > 240) return false;
  if (!/[A-Za-z]/.test(value)) return false;
  if (!/[.?!]$/.test(value)) return false;
  return value.split(" ").filter(Boolean).length >= 4;
}

export type SeedScene = {
  title: string;
  aim: string;
  lineA: string;
  lineB: string;
  key: LineKey;
  pick?: LineKey;
};

export const SEEDED_SCENES: SeedScene[] = [
  {
    title: "Ask for the deadline",
    aim: "Ask a colleague for the date the draft is due.",
    lineA: "Could you tell me the deadline for the draft?",
    lineB: "The coffee machine on the third floor is being cleaned.",
    key: "A",
    pick: "A",
  },
  {
    title: "Send the notes",
    aim: "Tell the group you will send the meeting notes today.",
    lineA: "I parked in the visitor bay this morning.",
    lineB: "I will send the meeting notes this afternoon.",
    key: "B",
    pick: "A",
  },
  {
    title: "Move the standup",
    aim: "Ask whether the standup can start fifteen minutes later.",
    lineA: "Could we start the standup fifteen minutes later tomorrow?",
    lineB: "The new chairs arrived in the storeroom.",
    key: "A",
  },
  {
    title: "Cover the front desk",
    aim: "Offer to cover the front desk during lunch.",
    lineA: "The quarterly figures are in the shared folder.",
    lineB: "I can cover the front desk from noon until one.",
    key: "B",
  },
  {
    title: "Status before Friday",
    aim: "Ask for a short status update before Friday.",
    lineA: "Could you send a short status update before Friday?",
    lineB: "The lobby plants were watered yesterday.",
    key: "A",
  },
  {
    title: "Quiet room for the call",
    aim: "Ask to use a quiet room for a client call.",
    lineA: "The printer toner was replaced last week.",
    lineB: "May I use a quiet room for the client call at three?",
    key: "B",
  },
];

export function sceneSentencesOk(aim: string, lineA: string, lineB: string) {
  if (!workplaceSentence(aim) || !workplaceSentence(lineA) || !workplaceSentence(lineB)) return false;
  const folded = [aim, lineA, lineB].map((line) => line.toLowerCase());
  return new Set(folded).size === 3;
}
