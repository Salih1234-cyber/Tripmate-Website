import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { changePassword, getMyStats, updateProfile } from "../api/users.js";
import { errorMessage } from "../api/auth.js";

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);

  const [name, setName] = useState(user.name);
  const [nameMsg, setNameMsg] = useState(null); // { type, text }
  const [nameBusy, setNameBusy] = useState(false);

  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwMsg, setPwMsg] = useState(null);
  const [pwBusy, setPwBusy] = useState(false);

  useEffect(() => {
    getMyStats(user._id).then(setStats).catch(() => setStats(null));
  }, [user._id]);

  const saveName = async (e) => {
    e.preventDefault();
    const clean = name.trim();
    if (clean.length < 2) return setNameMsg({ type: "error", text: "Name must be at least 2 characters." });
    setNameBusy(true);
    setNameMsg(null);
    try {
      const updated = await updateProfile({ name: clean });
      updateUser({ name: updated.name || clean });
      setNameMsg({ type: "ok", text: "Profile updated." });
    } catch (err) {
      setNameMsg({ type: "error", text: errorMessage(err) });
    } finally {
      setNameBusy(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword.length < 6) return setPwMsg({ type: "error", text: "New password must be at least 6 characters." });
    if (pw.newPassword !== pw.confirm) return setPwMsg({ type: "error", text: "The new passwords do not match." });
    setPwBusy(true);
    setPwMsg(null);
    try {
      await changePassword({ currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
      setPwMsg({ type: "ok", text: "Password changed." });
    } catch (err) {
      setPwMsg({ type: "error", text: errorMessage(err) });
    } finally {
      setPwBusy(false);
    }
  };

  const Msg = ({ m }) => (m ? <p className={m.type === "error" ? "form-error" : "notice"} role="status">{m.text}</p> : null);

  return (
    <div className="container section profile">
      <h1>Profile</h1>
      <p className="muted">{user.email} - {user.role === "admin" ? "Administrator" : "Tourist"}</p>

      <div className="stats">
        <Link to="/my-trips" className="stat"><strong>{stats?.trips ?? "-"}</strong><span>Trips</span></Link>
        <Link to="/favorites" className="stat"><strong>{stats?.favorites ?? "-"}</strong><span>Favorites</span></Link>
        <div className="stat"><strong>{stats?.reviews ?? "-"}</strong><span>Reviews</span></div>
      </div>

      <div className="profile__forms">
        <form className="auth__box" onSubmit={saveName}>
          <h2>Your details</h2>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="name" />
          </label>
          <label>
            Email
            <input value={user.email} disabled />
          </label>
          <Msg m={nameMsg} />
          <button className="btn" disabled={nameBusy}>{nameBusy ? "Saving..." : "Save changes"}</button>
        </form>

        <form className="auth__box" onSubmit={savePassword}>
          <h2>Change password</h2>
          <label>
            Current password
            <input type="password" value={pw.currentPassword} autoComplete="current-password"
              onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
          </label>
          <label>
            New password
            <input type="password" value={pw.newPassword} autoComplete="new-password"
              onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
          </label>
          <label>
            Repeat new password
            <input type="password" value={pw.confirm} autoComplete="new-password"
              onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
          </label>
          <Msg m={pwMsg} />
          <button className="btn" disabled={pwBusy}>{pwBusy ? "Changing..." : "Change password"}</button>
        </form>
      </div>

      <button className="btn btn--ghost" onClick={() => { logout(); navigate("/"); }}>Log out</button>
    </div>
  );
}
