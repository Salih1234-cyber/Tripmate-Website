import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container section">
      <h1>Page not found</h1>
      <p className="muted">The page you are looking for does not exist or was moved.</p>
      <Link className="btn" to="/">Go home</Link>
    </div>
  );
}
