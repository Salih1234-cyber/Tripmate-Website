import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TripCard from "../components/TripCard.jsx";
import { deleteTrip, getMyTrips } from "../api/trips.js";
import { errorMessage } from "../api/auth.js";

export default function MyTrips() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyTrips()
      .then(setTrips)
      .catch(() => setError("Could not load your trips. Check your connection and try again."))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (trip) => {
    if (!window.confirm(`Delete "${trip.title}"? This cannot be undone.`)) return;
    setError("");
    try {
      await deleteTrip(trip._id);
      setTrips((list) => list.filter((t) => t._id !== trip._id));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="container section">
      <div className="section__head">
        <h1>My trips</h1>
        <Link to="/planner" className="btn">New trip</Link>
      </div>

      {loading && <p className="muted">Loading your trips...</p>}
      {error && <p className="form-error">{error}</p>}
      {!loading && !error && trips.length === 0 && (
        <p className="muted">
          You have no trips yet. <Link to="/planner">Start planning</Link> or copy one from the <Link to="/trips">curated trips</Link>.
        </p>
      )}

      <div className="grid">
        {trips.map((t) => (
          <TripCard key={t._id} trip={t} to={`/planner/${t._id}`}>
            <Link className="btn btn--small" to={`/planner/${t._id}`}>Edit</Link>
            <button className="btn btn--ghost btn--small" onClick={() => remove(t)}>Delete</button>
          </TripCard>
        ))}
      </div>
    </div>
  );
}
