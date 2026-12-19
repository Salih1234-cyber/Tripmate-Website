// Search box + list used to add an attraction to the current day.
import { useMemo, useState } from "react";
import { filterAttractions } from "../lib/filterAttractions.js";
import { formatMoney } from "../lib/trip.js";

export default function AttractionPicker({ attractions, city, disabledIds, onAdd, onClose }) {
  const [search, setSearch] = useState("");
  const [onlyCity, setOnlyCity] = useState(Boolean(city));

  const results = useMemo(
    () => filterAttractions(attractions, { search, city: onlyCity ? city : "", sort: "popular" }).slice(0, 8),
    [attractions, search, onlyCity, city]
  );

  return (
    <div className="picker">
      <div className="picker__head">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search attractions to add..."
          aria-label="Search attractions to add"
          autoFocus
        />
        <button type="button" className="btn btn--ghost btn--small" onClick={onClose}>Done</button>
      </div>
      {city && (
        <label className="check">
          <input type="checkbox" checked={onlyCity} onChange={(e) => setOnlyCity(e.target.checked)} />
          Only show places in {city}
        </label>
      )}
      {results.length === 0 && <p className="muted">No attractions found.</p>}
      <ul className="picker__list">
        {results.map((a) => {
          const added = disabledIds.includes(a._id);
          return (
            <li key={a._id}>
              <div>
                <strong>{a.name}</strong>
                <span className="muted"> - {a.city}, {a.category}, {formatMoney(a.ticketPrice ?? 0)}</span>
              </div>
              <button type="button" className="btn btn--small" disabled={added} onClick={() => onAdd(a)}>
                {added ? "Added" : "Add"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
