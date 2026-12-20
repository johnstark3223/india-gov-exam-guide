import { describe, expect, it } from "vitest";
import { CALC_EXAMS, answerKey } from "@/data/calculator-exams";
import { qualify, score, withAnswer } from "@/lib/marks";

describe("score", () => {
  it("adds marks for right answers and takes negative marks for wrong ones", () => {
    // key ABCD: two right, one wrong, one blank
    const s = score("ABD-", "ABCD", { marksPerRight: 2, negative: 0.5 });
    expect(s).toMatchObject({ right: 2, wrong: 1, skipped: 1, marks: 3.5, max: 8 });
  });

  it("gives 0 for a question marked as not attempted", () => {
    const s = score("EEEE", "ABCD", { marksPerRight: 2, negative: 2 / 3 });
    expect(s).toMatchObject({ right: 0, wrong: 0, skipped: 4, marks: 0 });
  });

  it("takes nothing away when the exam has no negative marking", () => {
    const s = score("BBBB", "ABCD", { marksPerRight: 1, negative: 0 });
    expect(s).toMatchObject({ right: 1, wrong: 3, marks: 1 });
  });

  it("can go below zero with one-third negative marking", () => {
    const s = score("BADC", "ABCD", { marksPerRight: 2, negative: 2 / 3 });
    expect(s.marks).toBe(-2.67);
  });
});

describe("qualify", () => {
  it("needs 40% of 240 = 96 marks", () => {
    expect(qualify(96, 240, 40)).toEqual({ needed: 96, qualified: true, gap: 0 });
    expect(qualify(95.33, 240, 40)).toMatchObject({ qualified: false, gap: -0.67 });
  });

  it("needs 35% of 240 = 84 marks", () => {
    expect(qualify(84, 240, 35).qualified).toBe(true);
    expect(qualify(83, 240, 35).qualified).toBe(false);
  });
});

describe("calculator exams", () => {
  it("every exam has a full answer key for each shift and set", () => {
    for (const exam of CALC_EXAMS) {
      expect(exam.shifts.length).toBeGreaterThan(0);
      for (const shift of exam.shifts) {
        for (const set of exam.sets.length ? exam.sets : [""]) {
          expect(answerKey(exam, shift.id, set)).toMatch(new RegExp(`^[ABCD]{${exam.questions}}$`));
        }
      }
    }
  });

  it("a fully correct sheet scores full marks", () => {
    const exam = CALC_EXAMS[0]!;
    const key = answerKey(exam, exam.shifts[0]!.id, exam.sets[0] ?? "");
    expect(score(key, key, exam).marks).toBe(exam.questions * exam.marksPerRight);
  });
});

describe("withAnswer", () => {
  it("fills one question and leaves the rest blank", () => {
    expect(withAnswer("", 2, "C", 5)).toBe("--C--");
  });
});
