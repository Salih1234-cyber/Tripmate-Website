// Review summary + sortable list (Salih). Reviews are written with ReviewForm.
import { useMemo, useState } from "react";
import StarRating from "./StarRating.jsx";

const dateText = (d) => {
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString();
};

export function summarize(reviews) {
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  reviews.forEach((r) => {
    if (counts[r.rating] !== undefined) counts[r.rating] += 1;
  });
  const total = reviews.length;
  const average = total ? reviews.reduce((sum, r) => sum + r.rating, 0) / total : 0;
  return { counts, total, average };
}

export default function ReviewList({ reviews, currentUser, onDelete }) {
  const [sort, setSort] = useState("newest");
  const [busyId, setBusyId] = useState("");
  const { counts, total, average } = useMemo(() => summarize(reviews), [reviews]);

  const sorted = useMemo(() => {
    const list = [...reviews];
    if (sort === "highest") list.sort((a, b) => b.rating - a.rating);
    else if (sort === "lowest") list.sort((a, b) => a.rating - b.rating);
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return list;
  }, [reviews, sort]);

  const remove = async (id) => {
    if (!window.confirm("Delete your review?")) return;
    setBusyId(id);
    try {
      await onDelete(id);
    } finally {
      setBusyId("");
    }
  };

  if (total === 0) return <p className="muted">No reviews yet. Be the first to write one.</p>;

  return (
    <div>
      <div className="review-summary">
        <div className="review-summary__score">
          <strong>{average.toFixed(1)}</strong>
          <StarRating value={average} size={16} />
          <span className="muted">{total} review{total === 1 ? "" : "s"}</span>
        </div>
        <div className="review-summary__bars" aria-hidden="true">
          {[5, 4, 3, 2, 1].map((n) => (
            <div key={n} className="bar">
              <span>{n}</span>
              <div className="bar__track"><div className="bar__fill" style={{ width: `${(counts[n] / total) * 100}%` }} /></div>
              <span className="muted">{counts[n]}</span>
            </div>
          ))}
        </div>
      </div>

      <label className="review-sort">
        Sort reviews
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="highest">Highest rating</option>
          <option value="lowest">Lowest rating</option>
        </select>
      </label>

      {sorted.map((r) => {
        const mine = currentUser && r.user?._id && r.user._id === currentUser._id;
        return (
          <article key={r._id} className="review">
            <div className="review__head">
              <strong>{r.user?.name || "Visitor"}</strong>
              <StarRating value={r.rating} size={14} />
              <span className="muted review__date">{dateText(r.createdAt)}</span>
              {mine && onDelete && (
                <button type="button" className="link-btn" disabled={busyId === r._id} onClick={() => remove(r._id)}>
                  {busyId === r._id ? "Deleting..." : "Delete"}
                </button>
              )}
            </div>
            <p>{r.comment}</p>
          </article>
        );
      })}
    </div>
  );
}
