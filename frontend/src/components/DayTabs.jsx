// Day tabs of the trip planner. Props: days, active, onSelect(i), and (planner only) onAdd, onRemove
export default function DayTabs({ days, active, onSelect, onAdd, onRemove }) {
  return (
    <div className="daytabs">
      <div className="daytabs__list" role="tablist" aria-label="Trip days">
        {days.map((d, i) => (
          <button
            key={d.dayNumber}
            type="button"
            role="tab"
            aria-selected={i === active}
            className={`daytab ${i === active ? "is-active" : ""}`}
            onClick={() => onSelect(i)}
          >
            Day {d.dayNumber}
          </button>
        ))}
        {onAdd && (
          <button type="button" className="daytab daytab--add" onClick={onAdd} aria-label="Add a day">
            + Day
          </button>
        )}
      </div>
      {onRemove && days.length > 1 && (
        <button type="button" className="link-btn link-btn--danger" onClick={() => onRemove(active)}>
          Remove day {days[active]?.dayNumber}
        </button>
      )}
    </div>
  );
}
