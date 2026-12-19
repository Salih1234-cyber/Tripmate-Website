// Live weather from OpenWeatherMap (Salih). Props: lat, lng, compact (smaller version for the planner)
import { useEffect, useState } from "react";
import { getWeather, hasWeatherKey } from "../api/weather.js";

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function failureText(code) {
  if (code === "NO_KEY") {
    return import.meta.env.DEV
      ? "Live weather is off: add VITE_OPENWEATHER_KEY to your .env file."
      : "Weather is not available right now.";
  }
  if (code === "BAD_KEY") return "Weather is not available right now (API key problem).";
  return "Could not load the weather. Please try again in a moment.";
}

export default function WeatherWidget({ lat, lng, compact = false }) {
  const [state, setState] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    let cancelled = false;
    setState({ status: "loading" });
    getWeather(lat, lng)
      .then((data) => !cancelled && setState({ status: "ok", data }))
      .catch((err) => !cancelled && setState({ status: "error", code: err.message }));
    return () => {
      cancelled = true;
    };
  }, [lat, lng, attempt]);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  return (
    <section className={`weather ${compact ? "weather--compact" : ""}`} aria-label="Current weather" aria-live="polite">
      {state.status === "loading" && <p className="muted">Loading weather...</p>}

      {state.status === "error" && (
        <div className="weather__error">
          <p className="muted">{failureText(state.code)}</p>
          {hasWeatherKey && (
            <button type="button" className="btn btn--ghost btn--small" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </button>
          )}
        </div>
      )}

      {state.status === "ok" && (
        <>
          <div className="weather__main">
            {state.data.icon && (
              <img
                src={`https://openweathermap.org/img/wn/${state.data.icon}@2x.png`}
                alt=""
                width="56"
                height="56"
              />
            )}
            <div>
              <div className="weather__temp">{state.data.temp}&deg;C</div>
              <div className="weather__desc">{capitalize(state.data.description)}</div>
            </div>
          </div>
          {!compact && (
            <dl className="weather__facts">
              <dt>Feels like</dt><dd>{state.data.feelsLike}&deg;C</dd>
              <dt>Humidity</dt><dd>{state.data.humidity}%</dd>
              <dt>Wind</dt><dd>{state.data.windKmh} km/h</dd>
            </dl>
          )}
          {state.data.stale && <p className="muted weather__note">Showing the last saved data.</p>}
        </>
      )}
    </section>
  );
}
