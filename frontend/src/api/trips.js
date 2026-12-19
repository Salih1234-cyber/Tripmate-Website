// Trips API (Salih). Same pattern as attractions.js: VITE_USE_MOCK=true needs no backend.
//
// Expected backend endpoints (agree on these with Abdallah):
//   GET    /trips?curated=true   -> [trip]          public curated trips
//   GET    /trips/mine  (JWT)    -> [trip]          trips of the logged-in user
//   GET    /trips/:id            -> trip            (stops may be populated or plain ids)
//   POST   /trips       (JWT)    -> trip            body: { title, city, days, budget }
//   PUT    /trips/:id   (JWT)    -> trip            owner only
//   DELETE /trips/:id   (JWT)    -> { message }     owner only
//   POST   /trips/:id/copy (JWT) -> trip            copies a curated trip to the user's account
import api from "./client.js";
import { mockCuratedTrips } from "../data/mockTrips.js";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const clone = (x) => JSON.parse(JSON.stringify(x));

/* ---- mock storage: one list per user, kept in localStorage ---- */
function userId() {
  try {
    return JSON.parse(localStorage.getItem("user"))?._id || "guest";
  } catch {
    return "guest";
  }
}
function isAdminUser() {
  try {
    return JSON.parse(localStorage.getItem("user"))?.role === "admin";
  } catch {
    return false;
  }
}
const storeKey = () => `tripmate_mock_trips_${userId()}`;
function readMine() {
  try {
    return JSON.parse(localStorage.getItem(storeKey())) || [];
  } catch {
    return [];
  }
}
const writeMine = (list) => localStorage.setItem(storeKey(), JSON.stringify(list));

export async function getCuratedTrips() {
  if (!USE_MOCK) {
    const { data } = await api.get("/trips", { params: { curated: true } });
    return data;
  }
  await wait();
  return clone(mockCuratedTrips);
}

export async function getMyTrips() {
  if (!USE_MOCK) {
    const { data } = await api.get("/trips/mine");
    return data;
  }
  await wait();
  return readMine();
}

export async function getTrip(id) {
  if (!USE_MOCK) {
    const { data } = await api.get(`/trips/${id}`);
    return data;
  }
  await wait();
  const found = [...mockCuratedTrips, ...readMine()].find((t) => t._id === id);
  if (!found) throw new Error("Trip not found");
  return clone(found);
}

export async function createTrip(trip) {
  if (!USE_MOCK) {
    const { data } = await api.post("/trips", trip);
    return data;
  }
  await wait();
  const curated = Boolean(trip.isCurated) && isAdminUser();
  const created = { ...clone(trip), _id: `t${Date.now()}`, owner: userId(), isCurated: curated, createdAt: new Date().toISOString() };
  if (curated) mockCuratedTrips.unshift(created); // kept in memory while the app is open
  else writeMine([created, ...readMine()]);
  return clone(created);
}

export async function updateTrip(id, trip) {
  if (!USE_MOCK) {
    const { data } = await api.put(`/trips/${id}`, trip);
    return data;
  }
  await wait();
  const list = readMine();
  const i = list.findIndex((t) => t._id === id);
  const c = mockCuratedTrips.findIndex((t) => t._id === id);
  const admin = isAdminUser();
  if (i === -1 && !(admin && c !== -1)) throw new Error("Trip not found");
  const old = i !== -1 ? list[i] : mockCuratedTrips[c];
  const curated = admin ? Boolean(trip.isCurated) : false;
  const updated = { ...old, ...clone(trip), _id: id, owner: old.owner, isCurated: curated };
  // move the trip between "my trips" and "curated" when an admin changes the checkbox
  if (i !== -1) list.splice(i, 1);
  if (c !== -1) mockCuratedTrips.splice(c, 1);
  if (curated) mockCuratedTrips.unshift(updated);
  else list.unshift(updated);
  writeMine(list);
  return clone(updated);
}

export async function deleteTrip(id) {
  if (!USE_MOCK) {
    const { data } = await api.delete(`/trips/${id}`);
    return data;
  }
  await wait();
  writeMine(readMine().filter((t) => t._id !== id));
  return { message: "Trip deleted" };
}

export async function copyTrip(id) {
  if (!USE_MOCK) {
    const { data } = await api.post(`/trips/${id}/copy`);
    return data;
  }
  const source = await getTrip(id);
  const { _id, owner, createdAt, ...rest } = source;
  return createTrip({ ...rest, title: `${source.title} (my copy)` });
}
