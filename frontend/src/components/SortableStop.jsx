// One stop of a day in the planner: drag handle (dnd-kit) + up/down buttons (keyboard / fallback).
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Link } from "react-router-dom";
import { formatKm, formatMoney } from "../lib/trip.js";

export default function SortableStop({ stop, index, total, attraction, walkKm, onChange, onMove, onRemove }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: stop.key,
  });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.6 : 1 };

  return (
    <li ref={setNodeRef} style={style} className={`stop ${isDragging ? "is-dragging" : ""}`}>
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="stop__handle"
        aria-label={`Drag to reorder ${attraction?.name ?? "stop"}`}
        {...attributes}
        {...listeners}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="9" cy="6" r="1.8" /><circle cx="15" cy="6" r="1.8" />
          <circle cx="9" cy="12" r="1.8" /><circle cx="15" cy="12" r="1.8" />
          <circle cx="9" cy="18" r="1.8" /><circle cx="15" cy="18" r="1.8" />
        </svg>
      </button>

      <span className="stop__num">{index + 1}</span>

      <div className="stop__body">
        <div className="stop__title">
          {attraction ? <Link to={`/attractions/${attraction._id}`}>{attraction.name}</Link> : <span className="muted">Unknown attraction</span>}
          {attraction && (
            <span className="muted"> - {attraction.city}, {formatMoney(attraction.ticketPrice ?? 0)}</span>
          )}
        </div>
        {index > 0 && walkKm > 0 && <div className="stop__walk muted">about {formatKm(walkKm)} walk from the previous stop</div>}
        <div className="stop__fields">
          <label>
            Time
            <input type="time" value={stop.time} onChange={(e) => onChange({ time: e.target.value })} />
          </label>
          <label className="stop__note">
            Note
            <input
              type="text"
              maxLength={140}
              value={stop.note}
              placeholder="e.g. buy tickets online"
              onChange={(e) => onChange({ note: e.target.value })}
            />
          </label>
        </div>
      </div>

      <div className="stop__actions">
        <button type="button" className="icon-btn" onClick={() => onMove(-1)} disabled={index === 0} aria-label="Move up">&uarr;</button>
        <button type="button" className="icon-btn" onClick={() => onMove(1)} disabled={index === total - 1} aria-label="Move down">&darr;</button>
        <button type="button" className="icon-btn icon-btn--danger" onClick={onRemove} aria-label="Remove stop">&times;</button>
      </div>
    </li>
  );
}
