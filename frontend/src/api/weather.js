// OpenWeatherMap "current weather" (Salih).
// - The key comes from VITE_OPENWEATHER_KEY (see .env.example).
// - Results are cached for 10 minutes (memory + sessionStorage) to respect the free-plan limits.
// - If the API fails, an older cached value is returned instead of an error (marked stale).
// - A separate axios instance is used on purpose: our JWT must never be sent to a third party.
import axios from "axios";

const KEY = import.meta.env.VITE_OPENWEATHER_KEY;
const TTL = 10 * 60 * 1000;
const memory = new Map();
const http = axios.create({ baseURL: "https://api.openweathermap.org/data/2.5", timeout: 8000 });

export const hasWeatherKey = Boolean(KEY);

const cacheKey = (lat, lng) => `tripmate_weather_${lat.toFixed(2)}_${lng.toFixed(2)}`;

function readCache(key) {
  if (memory.has(key)) return memory.get(key);
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) {
      const value = JSON.parse(raw);
      memory.set(key, value);
      return value;
    }
  } catch { /* storage not available */ }
  return null;
}

function writeCache(key, value) {
  memory.set(key, value);
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch { /* storage not available */ }
}

export function parseWeather(data) {
  return {
    temp: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    humidity: data.main.humidity,
    windKmh: Math.round((data.wind?.speed ?? 0) * 3.6), // m/s -> km/h
    description: data.weather?.[0]?.description ?? "",
    icon: data.weather?.[0]?.icon ?? "",
    place: data.name ?? "",
    fetchedAt: Date.now(),
  };
}

/** Resolves with weather data, or rejects with an Error whose message is safe to show. */
export async function getWeather(lat, lng) {
  const key = cacheKey(lat, lng);
  const cached = readCache(key);
  if (cached && Date.now() - cached.fetchedAt < TTL) return cached;

  if (!KEY) {
    if (cached) return { ...cached, stale: true };
    throw new Error("NO_KEY");
  }
  try {
    const { data } = await http.get("/weather", { params: { lat, lon: lng, units: "metric", appid: KEY } });
    const fresh = parseWeather(data);
    writeCache(key, fresh);
    return fresh;
  } catch (err) {
    if (cached) return { ...cached, stale: true };
    throw new Error(err?.response?.status === 401 ? "BAD_KEY" : "UNAVAILABLE");
  }
}
