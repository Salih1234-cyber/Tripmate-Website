import { Link } from "react-router-dom";
import StarRating from "./StarRating.jsx";
import { imageUrl } from "../lib/images.js";

export default function AttractionCard({ attraction }) {
  const { _id, name, city, category, avgRating, reviewCount, ticketPrice, images } = attraction;
  const cover = imageUrl(images?.[0]);

  return (
    <Link to={`/attractions/${_id}`} className="card">
      {cover ? (
        <img className="card__img" src={cover} alt={name} loading="lazy" />
      ) : (
        <div className="card__img card__img--empty" aria-hidden="true">{name[0]}</div>
      )}
      <div className="card__body">
        <h3 className="card__title">{name}</h3>
        <p className="card__meta">{city} - {category}</p>
        <div className="card__row">
          <span className="card__rating">
            <StarRating value={avgRating} size={14} /> {avgRating.toFixed(1)}
            {reviewCount != null && <span className="muted"> ({reviewCount})</span>}
          </span>
          <span className="card__price">{ticketPrice === 0 ? "Free" : `$${ticketPrice}`}</span>
        </div>
      </div>
    </Link>
  );
}
