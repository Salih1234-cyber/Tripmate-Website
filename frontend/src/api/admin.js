// Admin API (admin role only).
//   GET    /admin/stats             -> { users, places, trips }
//   POST   /attractions             -> attraction      (admin)
//   PUT    /attractions/:id         -> attraction      (admin)
//   DELETE /attractions/:id         -> { message }     (admin)
//   POST   /attractions/:id/images  -> attraction      (admin, multipart field "images")
//   DELETE /attractions/:id/images  -> attraction      (admin, body { url })
//   DELETE /trips/:id               -> { message }     (admin, curated trips)
import api from "./client.js";
import { mockAttractions } from "../data/mockAttractions.js";
import { mockCuratedTrips } from "../data/mockTrips.js";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const clone = (x) => JSON.parse(JSON.stringify(x));

export async function getAdminStats() {
  if (!USE_MOCK) {
    const { data } = await api.get("/admin/stats");
    return data;
  }
  await wait();
  return { users: 124, places: mockAttractions.length, trips: mockCuratedTrips.length };
}

export async function createAttraction(values) {
  if (!USE_MOCK) {
    const { data } = await api.post("/attractions", values);
    return data;
  }
  await wait();
  const created = { ...clone(values), _id: `a${Date.now()}`, avgRating: 0, reviewCount: 0 };
  mockAttractions.push(created); // kept in memory while the app is open
  return clone(created);
}

export async function updateAttraction(id, values) {
  if (!USE_MOCK) {
    const { data } = await api.put(`/attractions/${id}`, values);
    return data;
  }
  await wait();
  const i = mockAttractions.findIndex((a) => a._id === id);
  if (i === -1) throw new Error("Attraction not found");
  mockAttractions[i] = { ...mockAttractions[i], ...clone(values), _id: id };
  return clone(mockAttractions[i]);
}

export async function deleteAttraction(id) {
  if (!USE_MOCK) {
    const { data } = await api.delete(`/attractions/${id}`);
    return data;
  }
  await wait();
  const i = mockAttractions.findIndex((a) => a._id === id);
  if (i !== -1) mockAttractions.splice(i, 1);
  return { message: "Attraction deleted" };
}

/** POST /attractions/:id/images  (multipart, field "images") -> attraction. Real backend only. */
export async function uploadImages(id, files) {
  if (USE_MOCK || !files?.length) return null;
  const body = new FormData();
  files.forEach((f) => body.append("images", f));
  const { data } = await api.post(`/attractions/${id}/images`, body); // the browser sets the multipart header
  return data;
}

/** DELETE /attractions/:id/images  body { url } -> attraction. Deletes the stored file of an uploaded image. */
export async function removeUploadedImage(id, url) {
  if (USE_MOCK || !url.startsWith("/uploads/")) return null;
  const { data } = await api.delete(`/attractions/${id}/images`, { data: { url } });
  return data;
}

export async function deleteCuratedTrip(id) {
  if (!USE_MOCK) {
    const { data } = await api.delete(`/trips/${id}`);
    return data;
  }
  await wait();
  const i = mockCuratedTrips.findIndex((t) => t._id === id);
  if (i !== -1) mockCuratedTrips.splice(i, 1);
  return { message: "Trip deleted" };
}
