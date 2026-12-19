import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AttractionCard from "../components/AttractionCard.jsx";
import { getFavorites, removeFavorite } from "../api/favorites.js";
import { errorMessage } from "../api/auth.js";

export default function Favorites() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getFavorites()
      .then(setItems)
      .catch(() => setError("Could not load your favorites. Check your connection and try again."))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (id) => {
    setError("");
    try {
      await removeFavorite(id);
      setItems((list) => list.filter((a) => a._id !== id));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="container section">
      <h1>Favorites</h1>
      <p className="muted">Places you saved. Open one to add it to a trip.</p>

      {loading && <p className="muted">Loading favorites...</p>}
      {error && <p className="form-error">{error}</p>}
      {!loading && !error && items.length === 0 && (
        <p className="muted">
          You have not saved any places yet. <Link to="/explore">Explore attractions</Link> and press Save.
        </p>
      )}

      <div className="grid">
        {items.map((a) => (
          <div key={a._id} className="favcard">
            <AttractionCard attraction={a} />
            <button className="btn btn--ghost btn--small" onClick={() => remove(a._id)}>Remove from favorites</button>
          </div>
        ))}
      </div>
    </div>
  );
}
