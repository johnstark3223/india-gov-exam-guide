import { describe, expect, it } from "vitest";
import { findCity } from "@/data/trip-data";
import { best, clock, journey, pickVehicle, roadKm, sameDay, toMinutes, vehicleQuotes } from "@/lib/trip";

const jaipur = findCity("Jaipur")!;
const jodhpur = findCity("Jodhpur")!;

describe("trip planner rules", () => {
  it("reads and prints clock times", () => {
    expect(toMinutes("09:30")).toBe(570);
    expect(toMinutes("25:00")).toBeNull();
    expect(clock(390)).toBe("6:30 AM");
    expect(clock(-60)).toBe("11:00 PM, day before");
    expect(clock(1470)).toBe("12:30 AM, next day");
  });

  it("uses a short fixed distance inside one city", () => {
    expect(roadKm(jaipur, jaipur)).toBe(12);
    expect(roadKm(jaipur, jodhpur)).toBeGreaterThan(280);
  });

  it("picks the vehicle by budget: car, then bike, then bus", () => {
    // 50 km one way: car 1200, bike 400, bus 200 for the round trip.
    expect(pickVehicle(50, 1500).quote.id).toBe("car");
    expect(pickVehicle(50, 500).quote.id).toBe("bike");
    expect(pickVehicle(50, 250).quote.id).toBe("bus");
    expect(pickVehicle(50, null).quote.id).toBe("bus");
    expect(pickVehicle(50, 100)).toMatchObject({ quote: { id: "bus", fare: 200 }, withinBudget: false });
  });

  it("does not send a bike further than 80 km", () => {
    expect(vehicleQuotes(100).map((q) => q.id)).toEqual(["car", "bus"]);
  });

  it("works out the same-day timings and refuses a start before 4 AM", () => {
    expect(sameDay(540, 780, 120)).toEqual({ leave: 390, startBack: 810, home: 930, ok: true });
    expect(sameDay(360, 600, 180).ok).toBe(false);
  });

  it("splits a trip between two cities into three parts", () => {
    const legs = journey(jaipur, jodhpur, "Home", "Centre");
    expect(legs).toHaveLength(3);
    const cheap = best(legs, "fare");
    const fast = best(legs, "minutes");
    expect(cheap.fare).toBeLessThanOrEqual(fast.fare);
    expect(fast.minutes).toBeLessThanOrEqual(cheap.minutes);
    expect(journey(jaipur, jaipur, "Home", "Centre")).toHaveLength(1);
  });
});
