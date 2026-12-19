// Create / edit form for attractions (admin).
// Props: initial (attraction or null), onSave(values, { files, removed }), onCancel
// Photos: existing ones can be removed, links can be added, and (with the real backend) files
// can be uploaded (JPG / PNG / WEBP, max 5 MB each, up to 5 at once).
import { useState } from "react";
import { CATEGORIES } from "../data/mockAttractions.js";
import useCities from "../hooks/useCities.js";
import { imageUrl } from "../lib/images.js";

const CAN_UPLOAD = import.meta.env.VITE_USE_MOCK !== "true";
const MAX_FILE = 5 * 1024 * 1024;

const blank = {
  name: "", city: "", country: "Türkiye", category: CATEGORIES[0], description: "",
  lat: "", lng: "", openingHours: "", ticketPrice: "0", linkInput: "",
};

const fromAttraction = (a) => ({
  name: a.name, city: a.city, country: a.country || "Türkiye", category: a.category, description: a.description || "",
  lat: String(a.location.lat), lng: String(a.location.lng), openingHours: a.openingHours || "",
  ticketPrice: String(a.ticketPrice ?? 0), linkInput: "",
});

export function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = "Enter a name.";
  if (f.city.trim().length < 2) e.city = "Enter a city.";
  if (f.description.trim().length < 10) e.description = "Write at least 10 characters.";
  const lat = Number(f.lat), lng = Number(f.lng);
  if (f.lat === "" || !Number.isFinite(lat) || lat < -90 || lat > 90) e.lat = "Latitude must be between -90 and 90.";
  if (f.lng === "" || !Number.isFinite(lng) || lng < -180 || lng > 180) e.lng = "Longitude must be between -180 and 180.";
  const price = Number(f.ticketPrice);
  if (f.ticketPrice === "" || !Number.isFinite(price) || price < 0) e.ticketPrice = "Price must be 0 or more.";
  return e;
}

export const toValues = (f, images) => ({
  name: f.name.trim(), city: f.city.trim(), country: f.country.trim() || "Türkiye", category: f.category,
  description: f.description.trim(), location: { lat: Number(f.lat), lng: Number(f.lng) },
  openingHours: f.openingHours.trim(), ticketPrice: Number(f.ticketPrice), images,
});

export default function AttractionForm({ initial, onSave, onCancel }) {
  const cities = useCities();
  const [f, setF] = useState(initial ? fromAttraction(initial) : blank);
  const [images, setImages] = useState(initial?.images || []);
  const [removed, setRemoved] = useState([]);
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const addLink = () => {
    const link = f.linkInput.trim();
    if (!/^https?:\/\/\S+$/.test(link)) return setErrors({ ...errors, linkInput: "Enter a link starting with http." });
    if (!images.includes(link)) setImages([...images, link]);
    setF({ ...f, linkInput: "" });
    setErrors({ ...errors, linkInput: undefined });
  };

  const removeImage = (url) => {
    setImages(images.filter((u) => u !== url));
    if (initial?.images?.includes(url)) setRemoved([...removed, url]);
  };

  const pickFiles = (e) => {
    const picked = [...e.target.files];
    const problem = picked.find((x) => !["image/jpeg", "image/png", "image/webp"].includes(x.type) || x.size > MAX_FILE);
    if (picked.length > 5) setErrors({ ...errors, files: "Choose up to 5 images at a time." });
    else if (problem) setErrors({ ...errors, files: `${problem.name}: only JPG, PNG or WEBP up to 5 MB.` });
    else {
      setErrors({ ...errors, files: undefined });
      setFiles(picked);
      return;
    }
    e.target.value = "";
    setFiles([]);
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(f);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setServerError("");
    try {
      await onSave(toValues(f, images), { files, removed });
    } catch (err) {
      setServerError(err?.response?.data?.message || err?.message || "Could not save.");
      setBusy(false);
    }
  };

  const Err = ({ k }) => (errors[k] ? <span className="form-error">{errors[k]}</span> : null);

  return (
    <form className="adminform" onSubmit={submit} noValidate>
      <h3>{initial ? `Edit ${initial.name}` : "Add new attraction"}</h3>
      <div className="adminform__grid">
        <label>Name<input value={f.name} onChange={set("name")} /><Err k="name" /></label>
        <label>City
          <input list="city-options" value={f.city} onChange={set("city")} placeholder="Choose or type a city" />
          <datalist id="city-options">{cities.map((c) => <option key={c} value={c} />)}</datalist>
          <Err k="city" />
        </label>
        <label>Category
          <select value={f.category} onChange={set("category")}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label>Ticket price (USD)<input type="number" min="0" step="1" value={f.ticketPrice} onChange={set("ticketPrice")} /><Err k="ticketPrice" /></label>
        <label>Latitude<input value={f.lat} onChange={set("lat")} placeholder="41.0086" /><Err k="lat" /></label>
        <label>Longitude<input value={f.lng} onChange={set("lng")} placeholder="28.9802" /><Err k="lng" /></label>
        <label>Opening hours<input value={f.openingHours} onChange={set("openingHours")} placeholder="09:00 - 18:00" /></label>
      </div>
      <label>Description<textarea rows="3" value={f.description} onChange={set("description")} /><Err k="description" /></label>

      <fieldset className="adminform__images">
        <legend>Photos</legend>
        {images.length === 0 && <p className="muted">No photos yet.</p>}
        <ul className="thumbs">
          {images.map((u) => (
            <li key={u}>
              <img src={imageUrl(u)} alt="" />
              <button type="button" className="icon-btn icon-btn--danger" aria-label="Remove photo" onClick={() => removeImage(u)}>&times;</button>
            </li>
          ))}
        </ul>
        <div className="adminform__linkrow">
          <input value={f.linkInput} onChange={set("linkInput")} placeholder="Image link (https://...)" aria-label="Image link" />
          <button type="button" className="btn btn--ghost btn--small" onClick={addLink}>Add link</button>
        </div>
        <Err k="linkInput" />
        {CAN_UPLOAD && (
          <label>Upload photos
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={pickFiles} />
            <Err k="files" />
          </label>
        )}
        {files.length > 0 && <p className="muted">{files.length} file(s) will be uploaded when you save.</p>}
      </fieldset>

      {serverError && <p className="form-error">{serverError}</p>}
      <div className="adminform__actions">
        <button className="btn" disabled={busy}>{busy ? "Saving..." : "Save attraction"}</button>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
