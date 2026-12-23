import { useCallback, useEffect, useState } from "react";
import type { Scope } from "@/data/exams";

export type PaperTimes = { report: string; start: string; end: string };

/** What one visitor has entered in the trip planner; kept on their own device. */
export type TripDraft = {
  scope: Scope | "";
  state: string;
  /** A listed exam's id, or "other" with the name typed in examName. */
  examId: string;
  examName: string;
  year: string;
  date: string;
  papers: 1 | 2;
  p1: PaperTimes;
  p2: PaperTimes;
  examCity: string;
  centre: string;
  pickupCity: string;
  pickupAddress: string;
  pin: string;
  geo: { lat: number; lng: number } | null;
  budget: string;
};

const KEY = "gie-trip-draft";
/** Trip summary handed to the contact form. */
export const TRIP_REQUEST_KEY = "gie-trip-request";

const noTimes: PaperTimes = { report: "", start: "", end: "" };

export const EMPTY_TRIP: TripDraft = {
  scope: "",
  state: "",
  examId: "",
  examName: "",
  year: "",
  date: "",
  papers: 1,
  p1: noTimes,
  p2: noTimes,
  examCity: "",
  centre: "",
  pickupCity: "",
  pickupAddress: "",
  pin: "",
  geo: null,
  budget: "",
};

/** The visitor's trip details; null until they have been read on the device. */
export function useTripDraft() {
  const [draft, setState] = useState<TripDraft | null>(null);

  useEffect(() => {
    let stored: unknown = null;
    try {
      const raw = window.localStorage.getItem(KEY);
      stored = raw ? (JSON.parse(raw) as unknown) : null;
    } catch {
      stored = null;
    }
    setState(
      stored && typeof stored === "object"
        ? { ...EMPTY_TRIP, ...(stored as Partial<TripDraft>) }
        : EMPTY_TRIP,
    );
  }, []);

  const setDraft = useCallback((next: TripDraft) => {
    setState(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Storage full or blocked: the planner still works for this visit.
    }
  }, []);

  return [draft, setDraft] as const;
}
