// Curated trips (public). Logged-in users can copy one to their own account.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import TripCard from "../components/TripCard.jsx";
import { copyTrip, getCuratedTrips } from "../api/trips.js";
import { errorMessage } from "../api/auth.js";
import { useAuth } from "../context/AuthContext.jsx";
import useCities from "../hooks/useCities.js";

export default function Trips() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [city, setCity] = useState("");
  const [busyId, setBusyId] = useState("");
  const cities = useCities();

  useEffect(() => {
    getCuratedTrips()
      .then(setTrips)
      .catch(() => setError("Could not load trips. Check your connection and try again."))
      .finally(() => setLoading(false));
  }, []);

  const copy = async (id) => {
    if (!user) return navigate("/login", { state: { from: "/trips" } });
    setBusyId(id);
    setError("");
    try {
      const created = await copyTrip(id);
      navigate(`/planner/${created._id}`, { state: { saved: true } });
    } catch (err) {
      setError(errorMessage(err));
      setBusyId("");
    }
  };

  const shown = trips.filter((t) => !city || t.city === city);

  return (
    <div className="container section">
      <h1>Curated trips</h1>
      <p className="muted">Ready-made itineraries. Open one to see the plan, or copy it and make it yours.</p>

      <div className="filters filters--one">
        <label>
          City
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">All cities</option>
            {cities.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>

      {loading && <p className="muted">Loading trips...</p>}
      {error && <p className="form-error">{error}</p>}
      {!loading && !error && shown.length === 0 && <p className="muted">No trips for this city yet.</p>}

      <div className="grid">
        {shown.map((t) => (
          <TripCard key={t._id} trip={t} to={`/trips/${t._id}`}>
            <button className="btn btn--small" onClick={() => copy(t._id)} disabled={busyId === t._id}>
              {busyId === t._id ? "Copying..." : "Copy to my trips"}
            </button>
          </TripCard>
        ))}
      </div>
    </div>
  );
}
