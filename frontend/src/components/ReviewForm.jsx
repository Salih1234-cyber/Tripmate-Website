import { useState } from "react";
import StarRating from "./StarRating.jsx";
import { postReview } from "../api/attractions.js";
import { errorMessage } from "../api/auth.js";

export default function ReviewForm({ attractionId, onCreated }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (rating === 0) return setError("Choose a star rating.");
    if (comment.trim().length < 3) return setError("Write a short comment.");
    setError("");
    setBusy(true);
    try {
      const created = await postReview({ attraction: attractionId, rating, comment: comment.trim() });
      onCreated(created);
      setRating(0);
      setComment("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="review-form" onSubmit={submit}>
      <h3>Write a review</h3>
      <StarRating value={rating} onChange={setRating} size={26} />
      <textarea
        rows="3"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="What did you think of this place?"
      />
      {error && <p className="form-error">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? "Posting..." : "Post review"}</button>
    </form>
  );
}
