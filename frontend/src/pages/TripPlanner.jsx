// Personal trip planner (Salih): days, add / remove / reorder stops, budget and walking estimate.
import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import DayTabs from "../components/DayTabs.jsx";
import SortableStop from "../components/SortableStop.jsx";
import AttractionPicker from "../components/AttractionPicker.jsx";
import MapView from "../components/MapView.jsx";
import WeatherWidget from "../components/WeatherWidget.jsx";
import useAttractions from "../hooks/useAttractions.js";
import { createTrip, getTrip, updateTrip } from "../api/trips.js";
import { errorMessage } from "../api/auth.js";
import { useAuth } from "../context/AuthContext.jsx";
import useCities from "../hooks/useCities.js";
import {
  addDay, addStop, dayCost, dayWalkingKm, emptyTrip, formatKm, formatMoney, moveStop, removeDay, removeStop,
  stopAttractionId, toPayload, tripCost, tripWalkingKm, updateStop, walkingKm, withKeys,
} from "../lib/trip.js";

export default function TripPlanner() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const cities = useCities();
  const navigate = useNavigate();
  const location = useLocation();
  const { list, byId, loading: attractionsLoading, error: attractionsError } = useAttractions();

  const [trip, setTrip] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [notOwner, setNotOwner] = useState(false);
  const [dayIndex, setDayIndex] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { type: "ok" | "error", text }
  const [showPicker, setShowPicker] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Load an existing trip, or start an empty one.
  useEffect(() => {
    setLoadError("");
    setNotOwner(false);
    setDayIndex(0);
    setDirty(false);
    setShowPicker(false);
    setMessage(location.state?.saved ? { type: "ok", text: "Trip saved." } : null);
    if (!id) {
      setTrip(withKeys(emptyTrip()));
      return;
    }
    setTrip(null);
    let cancelled = false;
    getTrip(id)
      .then((t) => {
        if (cancelled) return;
        const ownerId = t.owner && typeof t.owner === "object" ? t.owner._id : t.owner;
        // Curated trips and other people's trips are read-only.
        if (!isAdmin && (t.isCurated || (ownerId && user && ownerId !== user._id))) setNotOwner(true);
        else setTrip(withKeys(t));
      })
      .catch(() => !cancelled && setLoadError("This trip could not be found."));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user?._id, isAdmin]);

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const di = trip ? Math.min(dayIndex, trip.days.length - 1) : 0;
  const day = trip?.days[di];

  const dayPoints = useMemo(() => {
    if (!day) return [];
    return day.stops
      .map((s) => byId[stopAttractionId(s)])
      .filter(Boolean)
      .map((a) => ({ id: a._id, name: a.name, lat: a.location.lat, lng: a.location.lng }));
  }, [day, byId]);

  if (notOwner) return <Navigate to={`/trips/${id}`} replace />;
  if (loadError) {
    return (
      <div className="container section">
        <p className="form-error">{loadError}</p>
        <Link to="/my-trips">Back to My trips</Link>
      </div>
    );
  }
  if (!trip || attractionsLoading) return <div className="container section"><p className="muted">Loading planner...</p></div>;
  if (attractionsError) return <div className="container section"><p className="form-error">{attractionsError}</p></div>;

  const change = (fn) => {
    setTrip(fn);
    setDirty(true);
    setMessage(null);
  };

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const from = day.stops.findIndex((s) => s.key === active.id);
    const to = day.stops.findIndex((s) => s.key === over.id);
    change((t) => moveStop(t, di, from, to));
  };

  const handleAdd = (attraction) => {
    change((t) => {
      const next = addStop(t, di, attraction._id);
      return t.city ? next : { ...next, city: attraction.city }; // first stop decides the city
    });
  };

  const handleRemoveDay = (index) => {
    if (trip.days[index].stops.length > 0 && !window.confirm(`Remove day ${index + 1} and its stops?`)) return;
    change((t) => removeDay(t, index));
    setDayIndex(Math.max(0, Math.min(dayIndex, trip.days.length - 2)));
  };

  const save = async () => {
    if (!trip.title.trim()) return setMessage({ type: "error", text: "Give your trip a title." });
    setSaving(true);
    setMessage(null);
    try {
      const payload = toPayload(trip, byId);
      if (id) {
        const saved = await updateTrip(id, payload);
        setTrip(withKeys({ ...saved, days: saved.days?.length ? saved.days : payload.days }));
        setDirty(false);
        setMessage({ type: "ok", text: "Trip saved." });
      } else {
        const saved = await createTrip(payload);
        setDirty(false);
        navigate(`/planner/${saved._id}`, { replace: true, state: { saved: true } });
      }
    } catch (err) {
      setMessage({ type: "error", text: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const total = tripCost(trip, byId);
  const firstPlace = dayPoints[0];

  return (
    <div className="container section planner">
      <div className="planner__top">
        <h1>{id ? "Edit trip" : "New trip"}</h1>
        <div className="planner__save">
          {dirty && <span className="muted">Unsaved changes</span>}
          <button className="btn" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save trip"}</button>
        </div>
      </div>
      {message && (
        <p className={message.type === "error" ? "form-error" : "notice"} role="status">{message.text}</p>
      )}

      <div className="planner__meta">
        <label>
          Trip title
          <input
            type="text"
            value={trip.title}
            maxLength={80}
            onChange={(e) => change((t) => ({ ...t, title: e.target.value }))}
          />
        </label>
        <label>
          City
          <select value={trip.city} onChange={(e) => change((t) => ({ ...t, city: e.target.value }))}>
            <option value="">Not set</option>
            {(trip.city && !cities.includes(trip.city) ? [...cities, trip.city] : cities).map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>

      {isAdmin && (
        <label className="check planner__curated">
          <input
            type="checkbox"
            checked={Boolean(trip.isCurated)}
            onChange={(e) => change((t) => ({ ...t, isCurated: e.target.checked }))}
          />
          Publish as a curated trip (visible to everyone on the Trips page)
        </label>
      )}

      <div className="planner__grid">
        <section aria-label="Itinerary">
          <DayTabs
            days={trip.days}
            active={di}
            onSelect={setDayIndex}
            onAdd={() => {
              change(addDay);
              setDayIndex(trip.days.length);
            }}
            onRemove={handleRemoveDay}
          />

          {day.stops.length === 0 && <p className="muted planner__empty">No stops for this day yet. Add your first attraction below.</p>}

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={day.stops.map((s) => s.key)} strategy={verticalListSortingStrategy}>
              <ol className="stops">
                {day.stops.map((stop, i) => {
                  const attraction = byId[stopAttractionId(stop)];
                  const prev = i > 0 ? byId[stopAttractionId(day.stops[i - 1])] : null;
                  const walk = attraction && prev ? walkingKm(prev.location, attraction.location) : 0;
                  return (
                    <SortableStop
                      key={stop.key}
                      stop={stop}
                      index={i}
                      total={day.stops.length}
                      attraction={attraction}
                      walkKm={walk}
                      onChange={(patch) => change((t) => updateStop(t, di, i, patch))}
                      onMove={(dir) => change((t) => moveStop(t, di, i, i + dir))}
                      onRemove={() => change((t) => removeStop(t, di, i))}
                    />
                  );
                })}
              </ol>
            </SortableContext>
          </DndContext>

          {showPicker ? (
            <AttractionPicker
              attractions={list}
              city={trip.city}
              disabledIds={day.stops.map(stopAttractionId)}
              onAdd={handleAdd}
              onClose={() => setShowPicker(false)}
            />
          ) : (
            <button type="button" className="btn btn--ghost" onClick={() => setShowPicker(true)}>+ Add attraction</button>
          )}
        </section>

        <aside className="planner__side" aria-label="Trip summary">
          <div className="summary">
            <h2>Summary</h2>
            <dl className="facts">
              <dt>Day {day.dayNumber} budget</dt><dd>{formatMoney(dayCost(day, byId))}</dd>
              <dt>Day {day.dayNumber} walking</dt><dd>about {formatKm(dayWalkingKm(day, byId))}</dd>
              <dt>Estimated budget</dt><dd><strong>{formatMoney(total)}</strong></dd>
              <dt>Total walking</dt><dd>about {formatKm(tripWalkingKm(trip, byId))}</dd>
            </dl>
            <p className="muted summary__hint">Budget = ticket prices of all stops. Walking is a straight-line estimate.</p>
          </div>
          <MapView markers={dayPoints} height={260} numbered route />
          {firstPlace && <WeatherWidget lat={firstPlace.lat} lng={firstPlace.lng} compact />}
        </aside>
      </div>
    </div>
  );
}
