// Admin dashboard: statistics + attraction CRUD + curated trips (delete).
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AttractionForm from "../components/AttractionForm.jsx";
import { getAttractions } from "../api/attractions.js";
import { getCuratedTrips } from "../api/trips.js";
import {
  createAttraction, deleteAttraction, deleteCuratedTrip, getAdminStats, removeUploadedImage, updateAttraction, uploadImages,
} from "../api/admin.js";
import { invalidateCities } from "../hooks/useCities.js";
import { errorMessage } from "../api/auth.js";
import { formatMoney } from "../lib/trip.js";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [attractions, setAttractions] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | attraction
  const [filter, setFilter] = useState("");

  const load = () =>
    Promise.all([getAdminStats(), getAttractions({ sort: "popular" }), getCuratedTrips()])
      .then(([s, a, t]) => { setStats(s); setAttractions(a); setTrips(t); })
      .catch(() => setError("Could not load the dashboard data."))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const done = (text) => { invalidateCities(); setNotice(text); setEditing(null); return load(); };

  const save = async (values, { files = [], removed = [] } = {}) => {
    const isNew = editing === "new";
    const saved = isNew ? await createAttraction(values) : await updateAttraction(editing._id, values);
    // photos: delete the stored file of removed uploads, then upload the new ones
    for (const url of removed) await removeUploadedImage(saved._id, url);
    await uploadImages(saved._id, files);
    await done(isNew ? "Attraction created." : "Attraction updated.");
  };

  const removeAttraction = async (a) => {
    if (!window.confirm(`Delete "${a.name}"? This cannot be undone.`)) return;
    setError(""); setNotice("");
    try { await deleteAttraction(a._id); await done(`Deleted ${a.name}.`); } catch (err) { setError(errorMessage(err)); }
  };

  const removeTrip = async (t) => {
    if (!window.confirm(`Delete the curated trip "${t.title}"?`)) return;
    setError(""); setNotice("");
    try { await deleteCuratedTrip(t._id); await done(`Deleted ${t.title}.`); } catch (err) { setError(errorMessage(err)); }
  };

  const shown = attractions.filter((a) => a.name.toLowerCase().includes(filter.toLowerCase()));

  if (loading) return <div className="container section"><p className="muted">Loading dashboard...</p></div>;

  return (
    <div className="container section">
      <h1>Admin dashboard</h1>

      <div className="stats">
        <div className="stat"><strong>{stats?.users ?? "-"}</strong><span>Users</span></div>
        <div className="stat"><strong>{stats?.places ?? attractions.length}</strong><span>Places</span></div>
        <div className="stat"><strong>{stats?.trips ?? trips.length}</strong><span>Trips</span></div>
      </div>

      {error && <p className="form-error">{error}</p>}
      {notice && <p className="notice" role="status">{notice}</p>}

      <section className="admin__section">
        <div className="section__head">
          <h2>Manage attractions</h2>
          {!editing && <button className="btn" onClick={() => { setNotice(""); setEditing("new"); }}>+ Add new attraction</button>}
        </div>

        {editing && (
          <AttractionForm
            key={editing === "new" ? "new" : editing._id}
            initial={editing === "new" ? null : editing}
            onSave={save}
            onCancel={() => setEditing(null)}
          />
        )}

        <label className="admin__search">
          Search
          <input type="search" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter by name..." />
        </label>

        {shown.length === 0 && <p className="muted">No attractions found.</p>}
        <ul className="admin__list">
          {shown.map((a) => (
            <li key={a._id}>
              <div>
                <Link to={`/attractions/${a._id}`}><strong>{a.name}</strong></Link>
                <span className="muted"> - {a.city}, {a.category}, {formatMoney(a.ticketPrice ?? 0)}</span>
              </div>
              <div className="admin__actions">
                <button className="btn btn--small btn--ghost" onClick={() => { setNotice(""); setEditing(a); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
                <button className="btn btn--small btn--ghost btn--danger" onClick={() => removeAttraction(a)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="admin__section">
        <div className="section__head">
          <h2>Curated trips</h2>
          <Link to="/planner" className="btn btn--small">+ New curated trip</Link>
        </div>
        <p className="muted">Open the planner and tick &quot;Publish as a curated trip&quot; before saving.</p>
        {trips.length === 0 && <p className="muted">No curated trips.</p>}
        <ul className="admin__list">
          {trips.map((t) => (
            <li key={t._id}>
              <div>
                <Link to={`/trips/${t._id}`}><strong>{t.title}</strong></Link>
                <span className="muted"> - {t.city}, {t.days.length} day{t.days.length === 1 ? "" : "s"}</span>
              </div>
              <div className="admin__actions">
                <Link className="btn btn--small btn--ghost" to={`/planner/${t._id}`}>Edit</Link>
                <button className="btn btn--small btn--ghost btn--danger" onClick={() => removeTrip(t)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
