import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SearchBar from "../components/SearchBar.jsx";
import AttractionCard from "../components/AttractionCard.jsx";
import { getAttractions } from "../api/attractions.js";
import { CATEGORIES } from "../data/mockAttractions.js";

export default function Home() {
  const [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getAttractions({ sort: "popular" })
      .then((list) => setPopular(list.slice(0, 4)))
      .catch(() => setPopular([]))
      .finally(() => setLoading(false));
  }, []);

  const goSearch = (q) => navigate(`/explore?search=${encodeURIComponent(q)}`);

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Plan your days in the city, not your tabs.</h1>
          <p>Find attractions, check the weather, read reviews and build your itinerary in one place.</p>
          <SearchBar onSearch={goSearch} />
          <div className="chips">
            <Link to="/explore" className="chip">All</Link>
            {CATEGORIES.map((c) => (
              <Link key={c} to={`/explore?category=${c}`} className="chip">{c}</Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section__head">
          <h2>Popular attractions</h2>
          <Link to="/explore">See all</Link>
        </div>
        {loading ? (
          <p className="muted">Loading attractions...</p>
        ) : popular.length === 0 ? (
          <p className="muted">No attractions to show right now.</p>
        ) : (
          <div className="grid">
            {popular.map((a) => <AttractionCard key={a._id} attraction={a} />)}
          </div>
        )}
      </section>

      <section className="container section">
        <div className="section__head">
          <h2>Featured trips</h2>
          <Link to="/trips">Browse trips</Link>
        </div>
        <div className="grid">
          <Link to="/trips" className="card card--trip">
            <div className="card__body">
              <h3 className="card__title">3 days in Istanbul</h3>
              <p className="card__meta">6 stops - 3 days</p>
            </div>
          </Link>
        </div>
      </section>
    </>
  );
}
