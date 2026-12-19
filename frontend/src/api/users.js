// Profile API.
//   PUT /users/me           (JWT) body { name }                           -> user
//   PUT /users/me           (JWT) body { currentPassword, password }      -> user  (change password)
//   GET /users/me/stats     (JWT)                                         -> { trips, favorites, reviews }
import api from "./client.js";
import { getMyTrips } from "./trips.js";
import { getFavoriteIds } from "./favorites.js";
import { mockReviews } from "../data/mockAttractions.js";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));

export async function updateProfile({ name }) {
  if (!USE_MOCK) {
    const { data } = await api.put("/users/me", { name });
    return data;
  }
  await wait();
  const current = JSON.parse(localStorage.getItem("user") || "{}");
  return { ...current, name };
}

export async function changePassword({ currentPassword, newPassword }) {
  if (!USE_MOCK) {
    const { data } = await api.put("/users/me", { currentPassword, password: newPassword });
    return data;
  }
  await wait();
  if (currentPassword.length < 6) throw new Error("Current password is wrong.");
  return { message: "Password changed." };
}

export async function getMyStats(userId) {
  if (!USE_MOCK) {
    const { data } = await api.get("/users/me/stats");
    return data;
  }
  const [trips, favorites] = await Promise.all([getMyTrips(), getFavoriteIds()]);
  return {
    trips: trips.length,
    favorites: favorites.length,
    reviews: mockReviews.filter((r) => r.user?._id === userId).length,
  };
}
