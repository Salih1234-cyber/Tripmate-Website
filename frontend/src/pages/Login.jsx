import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../api/auth.js";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email address.";
    if (form.password.length < 6) e.password = "Password must be at least 6 characters.";
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setServerError("");
    try {
      await login(form.email, form.password);
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      setServerError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <form className="auth__box" onSubmit={submit} noValidate>
        <h1>Log in to TripMate</h1>

        <label>
          Email
          <input type="email" value={form.email} onChange={set("email")} autoComplete="email" />
          {errors.email && <span className="form-error">{errors.email}</span>}
        </label>

        <label>
          Password
          <input type="password" value={form.password} onChange={set("password")} autoComplete="current-password" />
          {errors.password && <span className="form-error">{errors.password}</span>}
        </label>

        {serverError && <p className="form-error">{serverError}</p>}
        <button className="btn" disabled={busy}>{busy ? "Logging in..." : "Log in"}</button>
        <p className="muted">No account? <Link to="/register">Sign up</Link></p>
      </form>
    </div>
  );
}
