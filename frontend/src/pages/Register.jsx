import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../api/auth.js";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email address.";
    if (form.password.length < 6) e.password = "Password must be at least 6 characters.";
    if (form.confirm !== form.password) e.confirm = "Passwords do not match.";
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
      await register(form.name.trim(), form.email, form.password);
      navigate("/", { replace: true });
    } catch (err) {
      setServerError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <form className="auth__box" onSubmit={submit} noValidate>
        <h1>Create your account</h1>

        <label>
          Name
          <input value={form.name} onChange={set("name")} autoComplete="name" />
          {errors.name && <span className="form-error">{errors.name}</span>}
        </label>

        <label>
          Email
          <input type="email" value={form.email} onChange={set("email")} autoComplete="email" />
          {errors.email && <span className="form-error">{errors.email}</span>}
        </label>

        <label>
          Password
          <input type="password" value={form.password} onChange={set("password")} autoComplete="new-password" />
          {errors.password && <span className="form-error">{errors.password}</span>}
        </label>

        <label>
          Confirm password
          <input type="password" value={form.confirm} onChange={set("confirm")} autoComplete="new-password" />
          {errors.confirm && <span className="form-error">{errors.confirm}</span>}
        </label>

        {serverError && <p className="form-error">{serverError}</p>}
        <button className="btn" disabled={busy}>{busy ? "Creating account..." : "Sign up"}</button>
        <p className="muted">Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
