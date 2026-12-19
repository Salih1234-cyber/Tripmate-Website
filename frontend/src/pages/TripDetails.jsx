// Read-only view of a trip (curated trips are opened here) with "Copy to my trips".
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import DayTabs from "../components/DayTabs.jsx";
import MapView from "../components/MapView.jsx";
import useAttractions from "../hooks/useAttractions.js";
import { copyTrip, getTrip } from "../api/trips.js";
import { errorMessage } from "../api/auth.js";
import { useAuth } from "../context/AuthContext.jsx";
import { dayCost, dayWalkingKm, formatKm, formatMoney, stopAttractionId, tripCost, tripWalkingKm } from "../lib/trip.js";

export default function TripDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { byId, loading: attractionsLoading } = useAttractions();
  const [trip, setTrip] = useState(null);
  const [error, setError] = useState("");
  const [dayIndex, setDayIndex] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setTrip(null);
    setError("");
    setDayIndex(0);
    getTrip(id).then(setTrip).catch(() => setError("This trip could not be found."));
  }, [id]);

  if (!trip && error) {
    return (
      <div className="container section">
        <p className="form-error">{error}</p>
        <Link to="/trips">Back to trips</Link>
      </div>
    );
  }
  if (!trip || attractionsLoading) return <div className="container section"><p className="muted">Loading trip...</p></div>;

  const di = Math.min(dayIndex, trip.days.length - 1);
  const day = trip.days[di];
  const places = day.stops.map((s) => ({ stop: s, a: byId[stopAttractionId(s)] }));
  const markers = places.filter((p) => p.a).map((p) => ({ id: p.a._id, name: p.a.name, lat: p.a.location.lat, lng: p.a.location.lng }));
  const ownerId = trip.owner && typeof trip.owner === "object" ? trip.owner._id : trip.owner;
  const isMine = user && !trip.isCurated && ownerId === user._id;

  const copy = async () => {
    if (!user) return navigate("/login", { state: { from: `/trips/${id}` } });
    setBusy(true);
    setError("");
    try {
      const created = await copyTrip(id);
      navigate(`/planner/${created._id}`, { state: { saved: true } });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="container section">
      <Link to="/trips" className="back">Back to trips</Link>
      <div className="details__head">
        <div>
          <h1>{trip.title}</h1>
          <p className="muted">
            {trip.city} - {trip.days.length} day{trip.days.length === 1 ? "" : "s"} - budget {formatMoney(tripCost(trip, byId))} - walking about {formatKm(tripWalkingKm(trip, byId))}
          </p>
        </div>
        <div className="details__actions">
          {isMine
            ? <Link className="btn" to={`/planner/${id}`}>Edit trip</Link>
            : <button className="btn" onClick={copy} disabled={busy}>{busy ? "Copying..." : "Copy to my trips"}</button>}
        </div>
      </div>
      {error && <p className="form-error">{error}</p>}

      <div className="planner__grid">
        <section>
          <DayTabs days={trip.days} active={di} onSelect={setDayIndex} />
          <ol className="stops stops--readonly">
            {places.map(({ stop, a }, i) => (
              <li key={i} className="stop">
                <span className="stop__num">{i + 1}</span>
                <div className="stop__body">
                  <div className="stop__title">
                    {a ? <Link to={`/attractions/${a._id}`}>{a.name}</Link> : <span className="muted">Unknown attraction</span>}
                    {stop.time && <span className="muted"> - {stop.time}</span>}
                  </div>
                  {a && <div className="muted">{a.city}, {a.category}, {formatMoney(a.ticketPrice ?? 0)}</div>}
                  {stop.note && <div className="stop__walk">{stop.note}</div>}
                </div>
              </li>
            ))}
          </ol>
          <p className="muted">Day {day.dayNumber}: {formatMoney(dayCost(day, byId))}, walking about {formatKm(dayWalkingKm(day, byId))}</p>
        </section>
        <aside className="planner__side">
          <MapView markers={markers} height={300} numbered route />
        </aside>
      </div>
    </div>
  );
}
