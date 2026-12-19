// "Add to trip" panel on the attraction page (Salih). Props: attraction, onDone(message)
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createTrip, getMyTrips, updateTrip } from "../api/trips.js";
import { errorMessage } from "../api/auth.js";
import useAttractions from "../hooks/useAttractions.js";
import { addDay, addStop, emptyTrip, stopAttractionId, toPayload, withKeys } from "../lib/trip.js";

export default function AddToTrip({ attraction, onDone }) {
  const { byId, loading: attractionsLoading } = useAttractions();
  const [trips, setTrips] = useState(null);
  const [tripId, setTripId] = useState("new");
  const [dayIndex, setDayIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyTrips()
      .then((list) => {
        setTrips(list);
        if (list.length) setTripId(list[0]._id);
      })
      .catch(() => {
        setTrips([]);
        setError("Could not load your trips. You can still start a new one.");
      });
  }, []);

  const selected = trips?.find((t) => t._id === tripId);
  const dayCount = selected?.days?.length ?? 1;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const lookup = { ...byId, [attraction._id]: attraction };
      if (tripId === "new" || !selected) {
        const draft = addStop(withKeys({ ...emptyTrip(attraction.city), title: `${attraction.city} trip` }), 0, attraction._id);
        const saved = await createTrip(toPayload(draft, lookup));
        onDone(`Added to a new trip "${saved.title}".`);
        return;
      }
      let trip = withKeys(selected);
      const isNewDay = dayIndex >= trip.days.length;
      if (!isNewDay && trip.days[dayIndex].stops.some((s) => stopAttractionId(s) === attraction._id)) {
        setError(`${attraction.name} is already in Day ${dayIndex + 1} of this trip.`);
        return;
      }
      if (isNewDay) trip = addDay(trip);
      const target = isNewDay ? trip.days.length - 1 : dayIndex;
      trip = addStop(trip, target, attraction._id);
      await updateTrip(selected._id, toPayload(trip, lookup));
      onDone(`Added to "${selected.title}" - Day ${target + 1}.`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (trips === null || attractionsLoading) return <p className="muted">Loading your trips...</p>;

  return (
    <form className="addtrip" onSubmit={submit}>
      <label>
        Trip
        <select value={tripId} onChange={(e) => { setTripId(e.target.value); setDayIndex(0); }}>
          {trips.map((t) => <option key={t._id} value={t._id}>{t.title}</option>)}
          <option value="new">+ New trip</option>
        </select>
      </label>
      {tripId !== "new" && (
        <label>
          Day
          <select value={dayIndex} onChange={(e) => setDayIndex(Number(e.target.value))}>
            {Array.from({ length: dayCount }, (_, i) => <option key={i} value={i}>Day {i + 1}</option>)}
            <option value={dayCount}>+ New day</option>
          </select>
        </label>
      )}
      <button className="btn" disabled={busy}>{busy ? "Adding..." : "Add"}</button>
      {error && <p className="form-error addtrip__error">{error}</p>}
      <p className="muted addtrip__hint">You can reorder stops later in the <Link to="/planner">planner</Link>.</p>
    </form>
  );
}
