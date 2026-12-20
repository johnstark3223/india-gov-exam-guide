import { useCallback, useEffect, useState } from "react";
import type { CalcExam, Category } from "@/data/calculator-exams";

/** What one visitor has entered for one exam; kept on their own device. */
export type Draft = {
  roll: string;
  shiftId: string;
  set: string;
  category: Category;
  /** One letter per question; see src/lib/marks.ts. */
  answers: string;
};

export type SavedResult = {
  examId: string;
  title: string;
  draft: Draft;
  marks: number;
  max: number;
  /** ISO date of the check. */
  checkedOn: string;
};

const RESULTS_KEY = "gie-calc-results";
const draftKey = (examId: string) => `gie-calc-draft:${examId}`;

export function emptyDraft(exam: CalcExam): Draft {
  return {
    roll: "",
    shiftId: exam.shifts.length === 1 ? (exam.shifts[0]?.id ?? "") : "",
    set: "",
    category: "general",
    answers: "",
  };
}

function read(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: the calculator still works for this visit.
  }
}

export function writeDraft(examId: string, draft: Draft) {
  write(draftKey(examId), draft);
}

/** Draft for the chosen exam; null until it has been read on the device. */
export function useDraft(exam: CalcExam | null) {
  const examId = exam?.id ?? null;
  const [state, setState] = useState<{ examId: string; draft: Draft } | null>(null);

  useEffect(() => {
    if (!exam) return;
    const stored = read(draftKey(exam.id));
    const draft =
      stored && typeof stored === "object"
        ? { ...emptyDraft(exam), ...(stored as Partial<Draft>) }
        : emptyDraft(exam);
    setState({ examId: exam.id, draft });
  }, [exam]);

  const setDraft = useCallback(
    (draft: Draft) => {
      if (!examId) return;
      setState({ examId, draft });
      writeDraft(examId, draft);
    },
    [examId],
  );

  const draft = state && state.examId === examId ? state.draft : null;
  return [draft, setDraft] as const;
}

/** Earlier checks saved on this device, newest first. */
export function useResults() {
  const [results, setResults] = useState<SavedResult[]>([]);

  useEffect(() => {
    const stored = read(RESULTS_KEY);
    if (Array.isArray(stored)) setResults(stored as SavedResult[]);
  }, []);

  const save = useCallback((next: SavedResult[]) => {
    setResults(next);
    write(RESULTS_KEY, next);
  }, []);

  return [results, save] as const;
}
