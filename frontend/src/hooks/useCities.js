import { useEffect, useState } from "react";
import { getAttractions } from "../api/attractions.js";
import { CITIES } from "../data/mockAttractions.js";

// City names are taken from the attractions themselves, so any city the backend has
// (or an admin adds) shows up in the filters. Loaded once and cached.
let cache = null;
let pending = null;

export const invalidateCities = () => {
  cache = null;
  pending = null;
};

function load() {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = getAttractions({})
      .then((list) => {
        cache = [...new Set(list.map((a) => a.city).filter(Boolean))].sort((a, b) => a.localeCompare(b, "tr"));
        return cache;
      })
      .catch(() => CITIES)
      .finally(() => {
        pending = null;
      });
  }
  return pending;
}

export default function useCities() {
  const [cities, setCities] = useState(cache || []);
  useEffect(() => {
    let cancelled = false;
    load().then((c) => !cancelled && setCities(c));
    return () => {
      cancelled = true;
    };
  }, []);
  return cities;
}
