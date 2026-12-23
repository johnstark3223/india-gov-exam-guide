/** Pure rules for the exam trip planner. Times are minutes from midnight of the exam day. */
import { INTERCITY_MODES, LOCAL_MODES, VEHICLES, type City, type Mode } from "@/data/trip-data";

/** Distance used when pickup and exam centre are in the same city. */
export const LOCAL_KM = 12;
const FIRST_MILE_KM = 6;
const LAST_MILE_KM = 5;
/** Spare time kept before reporting and after the exam ends. */
export const BUFFER_MIN = 30;
const EARLIEST_START = 4 * 60;
const LATEST_HOME = 23 * 60;

export function toMinutes(time: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h < 24 && min < 60 ? h * 60 + min : null;
}

/** 390 -> "6:30 AM"; times before or after the exam day say so. */
export function clock(minutes: number): string {
  const day = Math.floor(minutes / 1440);
  const m = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const text = `${h % 12 === 0 ? 12 : h % 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  return day < 0 ? `${text}, day before` : day > 0 ? `${text}, next day` : text;
}

export function duration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h === 0 ? `${m} min` : m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** Rough road distance: straight line plus 20%. */
export function roadKm(a: City, b: City): number {
  if (a.name === b.name) return LOCAL_KM;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(6371 * 2 * Math.asin(Math.sqrt(h)) * 1.2);
}

const travelMin = (km: number, speed: number) => Math.round((km / speed) * 60);

export type Quote = { id: string; label: string; fare: number; minutes: number };

/** Round-trip fare and one-way time for each vehicle we can send that far. */
export function vehicleQuotes(km: number): Quote[] {
  return VEHICLES.filter((v) => km <= v.maxKm).map((v) => ({
    id: v.id,
    label: v.label,
    fare: Math.max(v.minFare, Math.round((v.perKm * km * 2) / 10) * 10),
    minutes: travelMin(km, v.speed),
  }));
}

/** Most comfortable vehicle the budget covers; the cheapest when there is no budget or it is too low. */
export function pickVehicle(km: number, budget: number | null): { quote: Quote; withinBudget: boolean } {
  const quotes = vehicleQuotes(km);
  const cheapest = quotes.reduce((a, b) => (b.fare < a.fare ? b : a));
  if (budget === null) return { quote: cheapest, withinBudget: true };
  const fit = quotes.find((q) => q.fare <= budget);
  return fit ? { quote: fit, withinBudget: true } : { quote: cheapest, withinBudget: false };
}

/** Go and come back on the exam day: when to leave, when you are home, and whether that is sensible. */
export function sameDay(report: number, examEnd: number, minutes: number) {
  const leave = report - minutes - BUFFER_MIN;
  const startBack = examEnd + BUFFER_MIN;
  const home = startBack + minutes;
  return { leave, startBack, home, ok: leave >= EARLIEST_START && home <= LATEST_HOME };
}

export type LegOption = { mode: string; kind: Mode["kind"]; fare: number; minutes: number };
export type Leg = { from: string; to: string; km: number; options: LegOption[] };

function leg(from: string, to: string, km: number, modes: Mode[]): Leg {
  return {
    from,
    to,
    km,
    options: modes.map((m) => ({
      mode: m.mode,
      kind: m.kind,
      fare: Math.max(m.minFare, Math.round((m.perKm * km) / 5) * 5),
      minutes: travelMin(km, m.speed),
    })),
  };
}

/** Each part of the way from the pickup point to the exam centre, with every way to do it. */
export function journey(from: City, to: City, pickup: string, centre: string): Leg[] {
  if (from.name === to.name) return [leg(pickup, centre, LOCAL_KM, LOCAL_MODES)];
  return [
    leg(pickup, `${from.name} station or bus stand`, FIRST_MILE_KM, LOCAL_MODES),
    leg(from.name, to.name, roadKm(from, to), INTERCITY_MODES),
    leg(`${to.name} station or bus stand`, centre, LAST_MILE_KM, LOCAL_MODES),
  ];
}

export function reverse(legs: Leg[]): Leg[] {
  return [...legs].reverse().map((l) => ({ ...l, from: l.to, to: l.from }));
}

/** Total for the cheapest (or fastest) option on every leg, with 20 minutes at each change. */
export function best(legs: Leg[], by: "fare" | "minutes") {
  const picks = legs.map((l) => l.options.reduce((a, b) => (b[by] < a[by] ? b : a)));
  return {
    picks,
    fare: picks.reduce((s, p) => s + p.fare, 0),
    minutes: picks.reduce((s, p) => s + p.minutes, 0) + (legs.length - 1) * 20,
  };
}
