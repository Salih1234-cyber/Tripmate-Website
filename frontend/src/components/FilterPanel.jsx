import { CATEGORIES } from "../data/mockAttractions.js";
import useCities from "../hooks/useCities.js";

const DEFAULTS = { city: "", category: "", minRating: "0", maxPrice: "", sort: "popular" };

// filters: { city, category, minRating, maxPrice, sort }
export default function FilterPanel({ filters, onChange }) {
  const cities = useCities();
  const cityList = !filters.city || cities.includes(filters.city) ? cities : [...cities, filters.city];
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });
  const isFiltered = Object.keys(DEFAULTS).some((k) => (filters[k] ?? DEFAULTS[k]) !== DEFAULTS[k]);

  return (
    <div className="filters-wrap">
      <div className="filters">
        <label>
          City
          <select value={filters.city} onChange={set("city")}>
            <option value="">All cities</option>
            {cityList.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>

        <label>
          Category
          <select value={filters.category} onChange={set("category")}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>

        <label>
          Rating
          <select value={filters.minRating} onChange={set("minRating")}>
            <option value="0">Any rating</option>
            <option value="4">4 stars and up</option>
            <option value="4.5">4.5 stars and up</option>
          </select>
        </label>

        <label>
          Price
          <select value={filters.maxPrice ?? ""} onChange={set("maxPrice")}>
            <option value="">Any price</option>
            <option value="free">Free only</option>
            <option value="25">Up to $25</option>
            <option value="50">Up to $50</option>
          </select>
        </label>

        <label>
          Sort by
          <select value={filters.sort} onChange={set("sort")}>
            <option value="popular">Most popular</option>
            <option value="rating">Highest rated</option>
            <option value="price">Lowest price</option>
          </select>
        </label>
      </div>
      {isFiltered && (
        <button type="button" className="btn btn--ghost btn--small" onClick={() => onChange({ ...filters, ...DEFAULTS })}>
          Clear filters
        </button>
      )}
    </div>
  );
}
