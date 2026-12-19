import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SearchBar from "../components/SearchBar.jsx";
import FilterPanel from "../components/FilterPanel.jsx";
import AttractionCard from "../components/AttractionCard.jsx";
import MapView from "../components/MapView.jsx";
import { getAttractions } from "../api/attractions.js";

export default function Explore() {
  const [params, setParams] = useSearchParams();
  const [attractions, setAttractions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // The URL is the single source of truth, so links from Home work and filters are shareable.
  const filters = {
    search: params.get("search") || "",
    city: params.get("city") || "",
    category: params.get("category") || "",
    minRating: params.get("minRating") || "0",
    maxPrice: params.get("maxPrice") || "",
    sort: params.get("sort") || "popular",
  };

  const update = (next) => {
    const clean = {};
    Object.entries(next).forEach(([k, v]) => {
      if (v && v !== "0") clean[k] = v;
    });
    setParams(clean);
  };

  useEffect(() => {
    setLoading(true);
    setError("");
    getAttractions(filters)
      .then(setAttractions)
      .catch(() => setError("Could not load attractions. Check your connection and try again."))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const markers = attractions.map((a) => ({ id: a._id, name: a.name, lat: a.location.lat, lng: a.location.lng }));

  return (
    <div className="container section">
      <h1>Explore</h1>
      <SearchBar
        key={filters.search}
        initialValue={filters.search}
        onSearch={(search) => update({ ...filters, search })}
        placeholder="Search by name..."
      />
      <FilterPanel filters={filters} onChange={(f) => update({ ...filters, ...f })} />

      <div className="explore">
        <div className="explore__list">
          {loading && <p className="muted">Loading attractions...</p>}
          {!loading && !error && attractions.length > 0 && (
            <p className="muted" role="status">{attractions.length} place{attractions.length === 1 ? "" : "s"} found</p>
          )}
          {error && <p className="form-error">{error}</p>}
          {!loading && !error && attractions.length === 0 && (
            <p className="muted">No attractions match these filters. Try removing one.</p>
          )}
          <div className="grid grid--list">
            {attractions.map((a) => <AttractionCard key={a._id} attraction={a} />)}
          </div>
        </div>
        <div className="explore__map">
          <MapView markers={markers} height={480} scrollZoom />
        </div>
      </div>
    </div>
  );
}
