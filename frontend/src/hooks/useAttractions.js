import { useEffect, useMemo, useState } from "react";
import { getAttractions } from "../api/attractions.js";

/** Loads all attractions once and also gives a lookup object by id. */
export default function useAttractions() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getAttractions({ sort: "popular" })
      .then((l) => !cancelled && setList(l))
      .catch(() => !cancelled && setError("Could not load attractions."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const byId = useMemo(() => Object.fromEntries(list.map((a) => [a._id, a])), [list]);
  return { list, byId, loading, error };
}
