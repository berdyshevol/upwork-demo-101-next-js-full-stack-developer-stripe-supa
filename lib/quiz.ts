// Three sample IQ items standing in for the client's existing question bank.
// Each has exactly one correct option (index in `options`).
export type Question = {
  id: string;
  prompt: string;
  options: string[];
  correct: number;
};

export const QUESTIONS: Question[] = [
  {
    id: "q1",
    prompt: "Which number completes the sequence?  2, 4, 8, 16, ___",
    options: ["18", "24", "32", "30"],
    correct: 2, // 32
  },
  {
    id: "q2",
    prompt: "CAT is to KITTEN as DOG is to ___",
    options: ["BONE", "PUPPY", "BARK", "WOLF"],
    correct: 1, // PUPPY
  },
  {
    id: "q3",
    prompt:
      "If all Bloops are Razzies and all Razzies are Lazzies, then all Bloops are definitely ___",
    options: ["Lazzies", "Only Razzies", "Not Lazzies", "Sometimes Bloops"],
    correct: 0, // Lazzies
  },
];

/** Score = number of correct answers (0-3). answers[i] is the chosen option index. */
export function scoreAnswers(answers: number[]): number {
  return QUESTIONS.reduce(
    (sum, q, i) => sum + (answers[i] === q.correct ? 1 : 0),
    0
  );
}

/** Map a raw 0-3 sample score onto an illustrative IQ band for the result copy. */
export function iqEstimate(score: number): number {
  // 0->100, 1->110, 2->122, 3->135 — illustrative only.
  return [100, 110, 122, 135][Math.max(0, Math.min(3, score))];
}
