// Leaflet + OpenStreetMap map (Salih).
// Props (the first two are the original contract, the rest are optional):
//   markers   [{ id, name, lat, lng, label? }]
//   height    number | string
//   numbered  show 1, 2, 3... on the pins (trip planner)
//   route     draw a line between the markers in order (trip planner)
//   directions add a "Directions" link in each popup
//   scrollZoom allow zooming with the mouse wheel (off by default so page scrolling is not blocked)
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Vite does not find Leaflet's default icon files by itself, so we point to them.
const defaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const numberIcon = (n) =>
  L.divIcon({
    className: "map-pin",
    html: `<span>${Number(n)}</span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -14],
  });

const TURKEY_CENTER = [39, 35];

function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 15, { animate: false }); // no animation: avoids a Leaflet error when the page changes mid-animation
      return;
    }
    map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 15, animate: false });
  }, [map, points]);
  return null;
}

export default function MapView({
  markers = [],
  height = 320,
  numbered = false,
  route = false,
  directions = true,
  scrollZoom = false,
}) {
  const valid = markers.filter((m) => Number.isFinite(m.lat) && Number.isFinite(m.lng));
  // JSON key keeps the array stable between renders, so the map only re-fits when markers really change
  const pointsKey = JSON.stringify(valid.map((m) => [m.lat, m.lng]));
  const points = JSON.parse(pointsKey);

  return (
    <div className="map" style={{ height }}>
      <MapContainer
        center={points[0] || TURKEY_CENTER}
        zoom={points.length ? 13 : 5}
        scrollWheelZoom={scrollZoom}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds key={pointsKey} points={points} />
        {route && points.length > 1 && <Polyline positions={points} pathOptions={{ color: "#1b8a8f", weight: 4, dashArray: "8 8" }} />}
        {valid.map((m, i) => (
          <Marker
            key={`${m.id}-${i}`}
            position={[m.lat, m.lng]}
            icon={numbered ? numberIcon(m.label ?? i + 1) : defaultIcon}
            title={m.name}
          >
            <Popup>
              <strong>{m.name}</strong>
              <br />
              <Link to={`/attractions/${m.id}`}>View details</Link>
              {directions && (
                <>
                  {" - "}
                  <a
                    href={`https://www.openstreetmap.org/directions?to=${m.lat}%2C${m.lng}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Directions
                  </a>
                </>
              )}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      {valid.length === 0 && <p className="map__empty">No locations to show on the map.</p>}
    </div>
  );
}
