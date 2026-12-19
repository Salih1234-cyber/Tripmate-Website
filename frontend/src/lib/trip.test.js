import { describe, expect, it } from "vitest";
import {
  addDay, addStop, dayCost, emptyTrip, haversineKm, moveItem, moveStop, nextTime, removeDay, removeStop,
  toPayload, tripCost, withKeys, dayWalkingKm,
} from "./trip.js";
import { mockAttractions } from "../data/mockAttractions.js";

const byId = Object.fromEntries(mockAttractions.map((a) => [a._id, a]));
const build = (...ids) => ids.reduce((t, id) => addStop(t, 0, id), withKeys(emptyTrip("Istanbul")));

describe("trip logic", () => {
  it("moves items safely", () => {
    expect(moveItem([1, 2, 3], 0, 2)).toEqual([2, 3, 1]);
    expect(moveItem([1, 2, 3], 0, 5)).toEqual([1, 2, 3]);
  });
  it("adds stops with suggested times", () => {
    const t = build("1", "2", "3");
    expect(t.days[0].stops.map((s) => s.time)).toEqual(["09:00", "11:00", "13:00"]);
    expect(nextTime([])).toBe("09:00");
  });
  it("removes and reorders stops without touching the original", () => {
    const t = build("1", "2", "3");
    const moved = moveStop(t, 0, 0, 2);
    expect(moved.days[0].stops.map((s) => s.attraction)).toEqual(["2", "3", "1"]);
    expect(t.days[0].stops.map((s) => s.attraction)).toEqual(["1", "2", "3"]);
    expect(removeStop(t, 0, 1).days[0].stops.map((s) => s.attraction)).toEqual(["1", "3"]);
  });
  it("adds and removes days but keeps at least one", () => {
    let t = addDay(build("1"));
    expect(t.days.map((d) => d.dayNumber)).toEqual([1, 2]);
    t = removeDay(t, 0);
    expect(t.days.map((d) => d.dayNumber)).toEqual([1]);
    expect(removeDay(t, 0).days).toHaveLength(1);
  });
  it("calculates budget from ticket prices", () => {
    const t = build("1", "2", "7"); // 25 + 30 + 0
    expect(dayCost(t.days[0], byId)).toBe(55);
    expect(tripCost(t, byId)).toBe(55);
  });
  it("estimates distance", () => {
    expect(haversineKm({ lat: 0, lng: 0 }, { lat: 0, lng: 0 })).toBe(0);
    const km = haversineKm(byId["1"].location, byId["2"].location); // Hagia Sophia -> Galata Tower, about 1.95 km
    expect(km).toBeGreaterThan(1.8);
    expect(km).toBeLessThan(2.1);
    expect(dayWalkingKm(build("1", "2").days[0], byId)).toBeGreaterThan(km);
  });
  it("removes temporary keys and recalculates budget when saving", () => {
    const payload = toPayload({ ...build("1", "2"), title: "  Trip  " }, byId);
    expect(payload.title).toBe("Trip");
    expect(payload.budget).toBe(55);
    expect(payload.days[0].stops[0]).not.toHaveProperty("key");
  });
  it("accepts populated attractions from the API", () => {
    const t = withKeys({ title: "x", city: "", days: [{ dayNumber: 1, stops: [{ attraction: { _id: "1" }, time: "10:00" }] }] });
    expect(t.days[0].stops[0].attraction).toBe("1");
  });
});
