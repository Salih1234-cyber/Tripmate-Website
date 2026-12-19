import { describe, expect, it } from "vitest";
import { filterAttractions, normalize } from "./filterAttractions.js";
import { mockAttractions } from "../data/mockAttractions.js";

const names = (l) => l.map((a) => a.name);

describe("filterAttractions", () => {
  it("returns everything with no filters, most popular first", () => {
    const r = filterAttractions(mockAttractions, {});
    expect(r).toHaveLength(mockAttractions.length);
    expect(r[0].name).toBe("Hagia Sophia");
  });
  it("searches name, ignoring case and accents", () => {
    expect(names(filterAttractions(mockAttractions, { search: "TOPKAPI" }))).toEqual(["Topkapi Palace"]);
    expect(normalize("İzmir")).toBe("izmir");
  });
  it("requires every typed word to match", () => {
    expect(filterAttractions(mockAttractions, { search: "istanbul museum" }).every((a) => a.city === "Istanbul")).toBe(true);
    expect(filterAttractions(mockAttractions, { search: "hagia xyz" })).toHaveLength(0);
  });
  it("filters by city, category and rating", () => {
    expect(filterAttractions(mockAttractions, { city: "Ankara" }).every((a) => a.city === "Ankara")).toBe(true);
    expect(filterAttractions(mockAttractions, { category: "Nature" }).every((a) => a.category === "Nature")).toBe(true);
    expect(filterAttractions(mockAttractions, { minRating: "4.7" }).every((a) => a.avgRating >= 4.7)).toBe(true);
  });
  it("filters by price", () => {
    expect(filterAttractions(mockAttractions, { maxPrice: "free" }).every((a) => a.ticketPrice === 0)).toBe(true);
    expect(filterAttractions(mockAttractions, { maxPrice: "25" }).every((a) => a.ticketPrice <= 25)).toBe(true);
  });
  it("sorts by price and rating", () => {
    const price = filterAttractions(mockAttractions, { sort: "price" }).map((a) => a.ticketPrice);
    expect(price).toEqual([...price].sort((a, b) => a - b));
    const rating = filterAttractions(mockAttractions, { sort: "rating" }).map((a) => a.avgRating);
    expect(rating).toEqual([...rating].sort((a, b) => b - a));
  });
  it("does not change the original list", () => {
    const copy = [...mockAttractions];
    filterAttractions(mockAttractions, { sort: "price" });
    expect(mockAttractions).toEqual(copy);
  });
});
