import api from "./client.js";
import { mockAttractions, mockReviews } from "../data/mockAttractions.js";
import { filterAttractions } from "../lib/filterAttractions.js";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));

/**
 * params: { search, city, category, minRating, maxPrice, sort }
 *   maxPrice: "" (any) | "free" | "25" | "50"   (sent to the backend as a number, free = 0)
 *   sort:     "popular" | "rating" | "price"
 * Expected backend: GET /api/attractions?search=&city=&category=&minRating=&maxPrice=&sort=
 * Response: array of attractions
 */
export async function getAttractions(params = {}) {
  if (!USE_MOCK) {
    const query = {};
    Object.entries(params).forEach(([k, v]) => {
      if (v !== "" && v != null && !(k === "minRating" && Number(v) === 0)) query[k] = v;
    });
    if (query.maxPrice === "free") query.maxPrice = 0;
    const { data } = await api.get("/attractions", { params: query });
    return data;
  }
  await wait();
  return filterAttractions(mockAttractions, params);
}

export async function getAttraction(id) {
  if (!USE_MOCK) {
    const { data } = await api.get(`/attractions/${id}`);
    return data;
  }
  await wait();
  const found = mockAttractions.find((a) => a._id === id);
  if (!found) throw new Error("Attraction not found");
  return found;
}

export async function getReviews(attractionId) {
  if (!USE_MOCK) {
    const { data } = await api.get("/reviews", { params: { attraction: attractionId } });
    return data;
  }
  await wait();
  return mockReviews.filter((r) => r.attraction === attractionId);
}

function currentUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

export async function postReview(review) {
  // review: { attraction, rating, comment }
  if (!USE_MOCK) {
    const { data } = await api.post("/reviews", review);
    return data;
  }
  await wait();
  const me = currentUser();
  const created = {
    _id: String(Date.now()),
    user: { _id: me?._id, name: me?.name || "You" },
    createdAt: new Date().toISOString(),
    ...review,
  };
  mockReviews.unshift(created); // kept in memory so it survives navigating between pages
  return created;
}

/** DELETE /api/reviews/:id (JWT) - allowed for the review owner (and admin) */
export async function deleteReview(id) {
  if (!USE_MOCK) {
    const { data } = await api.delete(`/reviews/${id}`);
    return data;
  }
  await wait();
  const i = mockReviews.findIndex((r) => r._id === id);
  if (i !== -1) mockReviews.splice(i, 1);
  return { message: "Review deleted" };
}
