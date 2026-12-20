/** Scoring rule for the marks calculator. Answers and keys are strings with one letter per question. */

export type Rules = {
  marksPerRight: number;
  /** Marks taken away for each wrong answer; 0 when there is no negative marking. */
  negative: number;
};

export type Outcome = "right" | "wrong" | "skipped";

export type Score = {
  right: number;
  wrong: number;
  skipped: number;
  marks: number;
  max: number;
  percent: number;
};

/** "-" (or nothing) means left blank and "E" means marked as not attempted: both score 0. */
export const BLANK = "-";
export const NOT_ATTEMPTED = "E";

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function outcomeOf(answer: string | undefined, key: string | undefined): Outcome {
  if (!answer || answer === BLANK || answer === NOT_ATTEMPTED) return "skipped";
  return answer === key ? "right" : "wrong";
}

export function score(answers: string, key: string, rules: Rules): Score {
  let right = 0;
  let wrong = 0;
  for (let i = 0; i < key.length; i++) {
    const o = outcomeOf(answers[i], key[i]);
    if (o === "right") right++;
    else if (o === "wrong") wrong++;
  }
  const max = key.length * rules.marksPerRight;
  const marks = round2(right * rules.marksPerRight - wrong * rules.negative);
  return {
    right,
    wrong,
    skipped: key.length - right - wrong,
    marks,
    max,
    percent: max === 0 ? 0 : round2((marks / max) * 100),
  };
}

/** Whether the marks reach the qualifying percentage, and by how much they clear or miss it. */
export function qualify(marks: number, max: number, percentNeeded: number) {
  const needed = round2((max * percentNeeded) / 100);
  return { needed, qualified: marks >= needed, gap: round2(marks - needed) };
}

export function answerAt(answers: string, index: number): string {
  return answers[index] ?? BLANK;
}

export function withAnswer(answers: string, index: number, value: string, total: number): string {
  const padded = answers.padEnd(total, BLANK).slice(0, total);
  return padded.slice(0, index) + value + padded.slice(index + 1);
}

export function answeredCount(answers: string): number {
  let n = 0;
  for (const ch of answers) if (ch !== BLANK) n++;
  return n;
}

/** 96 -> "96", 61.333 -> "61.33". */
export function formatMarks(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}
