// Trip planner logic (Salih). Pure functions only, so they are easy to test.
//
// Trip shape (matches the Trip model in the proposal):
// { _id, title, owner, isCurated, city, budget,
//   days: [ { dayNumber, stops: [ { attraction: <id>, time: "09:00", note } ] } ] }
//
// While editing in the UI every stop also has a temporary `key` (needed by drag-and-drop).
// toPayload() removes it before saving.

const WALK_FACTOR = 1.25; // streets are longer than the straight line between two points

/** `attraction` can be an id or a populated object (depends on the backend) */
export const stopAttractionId = (stop) =>
  stop.attraction && typeof stop.attraction === "object" ? stop.attraction._id : stop.attraction;

let counter = 0;
export const makeKey = () => `stop-${Date.now().toString(36)}-${(counter++).toString(36)}`;

export function emptyTrip(city = "") {
  return { title: "My new trip", city, isCurated: false, budget: 0, days: [{ dayNumber: 1, stops: [] }] };
}

/** Returns a deep copy where every stop has a `key` and `attraction` is an id. */
export function withKeys(trip) {
  return {
    ...trip,
    days: (trip.days?.length ? trip.days : [{ dayNumber: 1, stops: [] }]).map((d, i) => ({
      dayNumber: i + 1,
      stops: (d.stops || []).map((s) => ({
        attraction: stopAttractionId(s),
        time: s.time || "",
        note: s.note || "",
        key: makeKey(),
      })),
    })),
  };
}

/** Clean object to send to the API (no temporary keys, budget recalculated). */
export function toPayload(trip, byId) {
  const days = trip.days.map((d, i) => ({
    dayNumber: i + 1,
    stops: d.stops.map(({ attraction, time, note }) => ({ attraction, time, note })),
  }));
  const clean = { title: trip.title.trim(), city: trip.city, isCurated: Boolean(trip.isCurated), days };
  return { ...clean, budget: tripCost({ days }, byId) };
}

/* ---------- array helpers ---------- */

export function moveItem(arr, from, to) {
  if (from === to || from < 0 || to < 0 || from >= arr.length || to >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

const mapDay = (trip, dayIndex, fn) => ({
  ...trip,
  days: trip.days.map((d, i) => (i === dayIndex ? fn(d) : d)),
});

/** Suggests a time for the next stop: 2 hours after the last one (max 21:00). */
export function nextTime(stops) {
  const last = [...stops].reverse().find((s) => /^\d{2}:\d{2}$/.test(s.time || ""));
  if (!last) return stops.length ? "" : "09:00";
  const [h, m] = last.time.split(":").map(Number);
  const next = Math.min(h + 2, 21);
  return `${String(next).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function addStop(trip, dayIndex, attractionId) {
  return mapDay(trip, dayIndex, (d) => ({
    ...d,
    stops: [...d.stops, { attraction: attractionId, time: nextTime(d.stops), note: "", key: makeKey() }],
  }));
}

export const removeStop = (trip, dayIndex, stopIndex) =>
  mapDay(trip, dayIndex, (d) => ({ ...d, stops: d.stops.filter((_, i) => i !== stopIndex) }));

export const moveStop = (trip, dayIndex, from, to) =>
  mapDay(trip, dayIndex, (d) => ({ ...d, stops: moveItem(d.stops, from, to) }));

export const updateStop = (trip, dayIndex, stopIndex, patch) =>
  mapDay(trip, dayIndex, (d) => ({
    ...d,
    stops: d.stops.map((s, i) => (i === stopIndex ? { ...s, ...patch } : s)),
  }));

export const addDay = (trip) => ({
  ...trip,
  days: [...trip.days, { dayNumber: trip.days.length + 1, stops: [] }],
});

/** A trip always keeps at least one day. */
export function removeDay(trip, dayIndex) {
  if (trip.days.length <= 1) return trip;
  return {
    ...trip,
    days: trip.days.filter((_, i) => i !== dayIndex).map((d, i) => ({ ...d, dayNumber: i + 1 })),
  };
}

/* ---------- numbers: budget and walking distance ---------- */

export function haversineKm(a, b) {
  const rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Approximate walking distance (km) between two stops. */
export const walkingKm = (a, b) => haversineKm(a, b) * WALK_FACTOR;

export function dayWalkingKm(day, byId) {
  const points = day.stops.map((s) => byId[stopAttractionId(s)]?.location).filter(Boolean);
  let total = 0;
  for (let i = 1; i < points.length; i++) total += walkingKm(points[i - 1], points[i]);
  return total;
}

export const tripWalkingKm = (trip, byId) => trip.days.reduce((sum, d) => sum + dayWalkingKm(d, byId), 0);

export const dayCost = (day, byId) =>
  day.stops.reduce((sum, s) => sum + (byId[stopAttractionId(s)]?.ticketPrice ?? 0), 0);

export const tripCost = (trip, byId) => trip.days.reduce((sum, d) => sum + dayCost(d, byId), 0);

export const stopCount = (trip) => trip.days.reduce((sum, d) => sum + d.stops.length, 0);

export const formatKm = (km) => `${km.toFixed(1)} km`;
export const formatMoney = (n) => (n === 0 ? "Free" : `$${Math.round(n)}`);
