// Read-only: <StarRating value={4.5} />
// Interactive: <StarRating value={rating} onChange={setRating} />
export default function StarRating({ value = 0, onChange, size = 18 }) {
  const rounded = Math.round(value);
  return (
    <span className="stars" role={onChange ? "radiogroup" : "img"} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= rounded;
        const star = (
          <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"
              fill={filled ? "var(--gold)" : "none"}
              stroke={filled ? "var(--gold)" : "var(--muted)"}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        );
        return onChange ? (
          <button type="button" key={n} className="stars__btn" onClick={() => onChange(n)} aria-label={`${n} stars`}>
            {star}
          </button>
        ) : (
          <span key={n}>{star}</span>
        );
      })}
    </span>
  );
}
