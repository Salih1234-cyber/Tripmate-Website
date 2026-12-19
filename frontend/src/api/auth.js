import api from "./client.js";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const wait = (ms = 300) => new Promise((r) => setTimeout(r, ms));

/** POST /api/auth/login    body: { email, password }       -> { token, user } */
export async function loginRequest(email, password) {
  if (USE_MOCK) {
    await wait();
    if (password.length < 6) throw new Error("Wrong email or password.");
    const role = email.startsWith("admin") ? "admin" : "user";
    return { token: "mock-token", user: { _id: "u1", name: email.split("@")[0], email, role } };
  }
  const { data } = await api.post("/auth/login", { email, password });
  return data;
}

/** POST /api/auth/register body: { name, email, password } -> { token, user } */
export async function registerRequest(name, email, password) {
  if (USE_MOCK) {
    await wait();
    return { token: "mock-token", user: { _id: "u1", name, email, role: "user" } };
  }
  const { data } = await api.post("/auth/register", { name, email, password });
  return data;
}

/** Turns an axios/Error object into a message for the UI */
export function errorMessage(err) {
  return err?.response?.data?.message || err?.message || "Something went wrong. Please try again.";
}
