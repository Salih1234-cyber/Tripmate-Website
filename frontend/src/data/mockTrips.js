// Curated trips for mock mode (same shape as the Trip model in the proposal).
import { mockAttractions } from "./mockAttractions.js";
import { tripCost } from "../lib/trip.js";

const byId = Object.fromEntries(mockAttractions.map((a) => [a._id, a]));
const stop = (attraction, time, note = "") => ({ attraction, time, note });

const trips = [
  {
    _id: "c1", title: "3 days in Istanbul", city: "Istanbul", isCurated: true, owner: "admin",
    days: [
      { dayNumber: 1, stops: [stop("1", "09:00", "Arrive at opening to avoid the queue."), stop("7", "11:30")] },
      { dayNumber: 2, stops: [stop("4", "09:30", "Allow time for the Harem section."), stop("8", "14:00", "Bring cash for small shops.")] },
      { dayNumber: 3, stops: [stop("2", "10:00", "Great views of the Golden Horn."), stop("9", "14:00", "Relaxed walk, good for photos.")] },
    ],
  },
  {
    _id: "c2", title: "Old city in one day", city: "Istanbul", isCurated: true, owner: "admin",
    days: [{ dayNumber: 1, stops: [stop("1", "09:00"), stop("3", "11:00"), stop("7", "13:00"), stop("8", "15:00")] }],
  },
  {
    _id: "c3", title: "Ankara: history weekend", city: "Ankara", isCurated: true, owner: "admin",
    days: [
      { dayNumber: 1, stops: [stop("5", "09:30", "Be there for the guard change.")] },
      { dayNumber: 2, stops: [stop("10", "10:00")] },
    ],
  },
  {
    _id: "c4", title: "Izmir: food and bazaar", city: "Izmir", isCurated: true, owner: "admin",
    days: [{ dayNumber: 1, stops: [stop("6", "10:00", "Try boyoz and a Turkish coffee."), stop("11", "15:00")] }],
  },
];

export const mockCuratedTrips = trips.map((t) => ({ ...t, budget: tripCost(t, byId) }));
