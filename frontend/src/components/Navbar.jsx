import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    close();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__logo" onClick={close}>
          TripMate
        </Link>

        <button
          className="navbar__toggle"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`navbar__links ${open ? "is-open" : ""}`}>
          <NavLink to="/" end onClick={close}>Home</NavLink>
          <NavLink to="/explore" onClick={close}>Explore</NavLink>
          <NavLink to="/trips" onClick={close}>Trips</NavLink>
          {user && <NavLink to="/my-trips" onClick={close}>My trips</NavLink>}
          {user && <NavLink to="/favorites" onClick={close}>Favorites</NavLink>}
          {isAdmin && <NavLink to="/admin" onClick={close}>Admin</NavLink>}

          <span className="navbar__spacer" />

          {user ? (
            <>
              <NavLink to="/profile" onClick={close}>{user.name}</NavLink>
              <button className="btn btn--ghost" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={close}>Log in</NavLink>
              <Link to="/register" className="btn" onClick={close}>Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
