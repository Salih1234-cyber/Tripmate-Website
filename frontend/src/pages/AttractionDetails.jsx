import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import StarRating from "../components/StarRating.jsx";
import MapView from "../components/MapView.jsx";
import WeatherWidget from "../components/WeatherWidget.jsx";
import ReviewForm from "../components/ReviewForm.jsx";
import ReviewList from "../components/ReviewList.jsx";
import AddToTrip from "../components/AddToTrip.jsx";
import { imageUrl } from "../lib/images.js";
import { addFavorite, getFavoriteIds, removeFavorite } from "../api/favorites.js";
import { deleteReview, getAttraction, getReviews } from "../api/attractions.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function AttractionDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [attraction, setAttraction] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showAddToTrip, setShowAddToTrip] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setAttraction(null);
    setError("");
    Promise.all([getAttraction(id), getReviews(id)])
      .then(([a, r]) => {
        setAttraction(a);
        setReviews(r);
      })
      .catch(() => setError("This attraction could not be found."));
  }, [id]);

  // Guests are sent to log in, then come back here.
  const requireLogin = (action) => {
    if (!user) return navigate("/login", { state: { from: `/attractions/${id}` } });
    action();
  };

  const addToTrip = () => requireLogin(() => { setNotice(""); setShowAddToTrip((v) => !v); });
  useEffect(() => {
    setSaved(false);
    if (user) getFavoriteIds().then((ids) => setSaved(ids.includes(id))).catch(() => {});
  }, [id, user]);

  const save = () => requireLogin(async () => {
    try {
      if (saved) {
        await removeFavorite(id);
        setSaved(false);
        setNotice("Removed from favorites.");
      } else {
        await addFavorite(id);
        setSaved(true);
        setNotice("Saved to favorites.");
      }
    } catch {
      setNotice("Could not update favorites. Please try again.");
    }
  });

  const removeReview = async (reviewId) => {
    await deleteReview(reviewId);
    setReviews((list) => list.filter((r) => r._id !== reviewId));
  };

  if (error) {
    return (
      <div className="container section">
        <p className="form-error">{error}</p>
        <Link to="/explore">Back to Explore</Link>
      </div>
    );
  }
  if (!attraction) return <div className="container section"><p className="muted">Loading...</p></div>;

  const myReview = user && reviews.some((r) => r.user?._id && r.user._id === user._id);
  const { name, city, category, description, openingHours, ticketPrice, avgRating, location, images } = attraction;

  return (
    <div className="container section details">
      <Link to="/explore" className="back">Back to Explore</Link>

      {images?.[0]
        ? <img className="details__img" src={imageUrl(images[0])} alt={name} />
        : <div className="details__img details__img--empty" aria-hidden="true">{name[0]}</div>}

      <div className="details__head">
        <div>
          <h1>{name}</h1>
          <p className="muted">{city} - {category}</p>
          <p><StarRating value={avgRating} /> {avgRating.toFixed(1)} ({reviews.length} reviews)</p>
        </div>
        <div className="details__actions">
          <button className="btn" onClick={addToTrip}>Add to trip</button>
          <button className="btn btn--ghost" onClick={save} aria-pressed={saved}>{saved ? "Saved" : "Save"}</button>
        </div>
      </div>
      {showAddToTrip && (
        <AddToTrip
          attraction={{ ...attraction, _id: attraction._id || id }}
          onDone={(text) => { setShowAddToTrip(false); setNotice(text); }}
        />
      )}
      {notice && <p className="notice" role="status">{notice}</p>}

      <div className="details__grid">
        <div>
          <p>{description}</p>
          <dl className="facts">
            <dt>Opening hours</dt><dd>{openingHours}</dd>
            <dt>Ticket price</dt><dd>{ticketPrice === 0 ? "Free" : `$${ticketPrice}`}</dd>
          </dl>
          <WeatherWidget lat={location.lat} lng={location.lng} />
        </div>
        <MapView markers={[{ id, name, lat: location.lat, lng: location.lng }]} height={300} />
      </div>

      <section className="reviews">
        <h2>Reviews ({reviews.length})</h2>
        <ReviewList reviews={reviews} currentUser={user} onDelete={removeReview} />

        {user && myReview ? (
          <p className="muted">You have already reviewed this place. Delete your review to write a new one.</p>
        ) : user ? (
          <ReviewForm attractionId={id} onCreated={(r) => setReviews([r, ...reviews])} />
        ) : (
          <p><Link to="/login" state={{ from: `/attractions/${id}` }}>Log in</Link> to write a review.</p>
        )}
      </section>
    </div>
  );
}
