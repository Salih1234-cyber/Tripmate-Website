// Images uploaded by an admin are stored by the backend as "/uploads/<file>".
// They must be loaded from the API server, not from the frontend server.
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const API_ORIGIN = API.replace(/\/api\/?$/, "");

export const imageUrl = (u) => (typeof u === "string" && u.startsWith("/uploads/") ? `${API_ORIGIN}${u}` : u);
