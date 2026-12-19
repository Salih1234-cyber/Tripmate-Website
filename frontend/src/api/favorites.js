// Favorites API. VITE_USE_MOCK=true keeps them in localStorage per user.
//
// Expected backend endpoints (User.favorites = [Attraction ids]):
//   GET    /users/favorites        (JWT) -> [attraction]   populated
//   POST   /users/favorites/:id    (JWT) -> [attraction]   the new list
//   DELETE /users/favorites/:id    (JWT) -> [attraction]   the new list
import api from "./client.js";
import { mockAttractions } from "../data/mockAttractions.js";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const wait = (ms = 200) => new Promise((r) => setTimeout(r, ms));

function userId() {
  try {
    return JSON.parse(localStorage.getItem("user"))?._id || "guest";
  } catch {
    return "guest";
  }
}
const key = () => `tripmate_mock_favorites_${userId()}`;
function readIds() {
  try {
    return JSON.parse(localStorage.getItem(key())) || [];
  } catch {
    return [];
  }
}
const writeIds = (ids) => localStorage.setItem(key(), JSON.stringify(ids));

/** Full attraction objects the user saved */
export async function getFavorites() {
  if (!USE_MOCK) {
    const { data } = await api.get("/users/favorites");
    return data;
  }
  await wait();
  const ids = readIds();
  return ids.map((id) => mockAttractions.find((a) => a._id === id)).filter(Boolean);
}

/** Only the ids (cheap check for the Save button) */
export async function getFavoriteIds() {
  if (!USE_MOCK) {
    const list = await getFavorites();
    return list.map((a) => a._id);
  }
  await wait(100);
  return readIds();
}

export async function addFavorite(id) {
  if (!USE_MOCK) {
    const { data } = await api.post(`/users/favorites/${id}`);
    return data;
  }
  await wait(100);
  const ids = readIds();
  if (!ids.includes(id)) writeIds([id, ...ids]);
  return { favorites: readIds() };
}

export async function removeFavorite(id) {
  if (!USE_MOCK) {
    const { data } = await api.delete(`/users/favorites/${id}`);
    return data;
  }
  await wait(100);
  writeIds(readIds().filter((x) => x !== id));
  return { favorites: readIds() };
}
