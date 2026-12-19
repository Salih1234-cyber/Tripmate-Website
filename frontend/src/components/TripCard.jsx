import { Link } from "react-router-dom";
import { formatMoney, stopCount } from "../lib/trip.js";

// to: where the card links to. children: action buttons shown under the card text.
export default function TripCard({ trip, to, children }) {
  const days = trip.days?.length ?? 0;
  const stops = stopCount(trip);
  return (
    <div className="card card--trip tripcard">
      <Link to={to} className="tripcard__link">
        <div className="card__body">
          <h3 className="card__title">{trip.title}</h3>
          <p className="card__meta">
            {trip.city || "Several cities"} - {days} day{days === 1 ? "" : "s"} - {stops} stop{stops === 1 ? "" : "s"}
          </p>
          <p className="card__price">Estimated budget: {formatMoney(trip.budget ?? 0)}</p>
        </div>
      </Link>
      {children && <div className="tripcard__actions">{children}</div>}
    </div>
  );
}
