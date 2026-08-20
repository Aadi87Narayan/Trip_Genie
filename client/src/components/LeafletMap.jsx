import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const createIcon = (type) => {
  const colors = {
    destination: "#00ffff",
    restaurant: "#ff00ff",
    hotel: "#00ff00",
    attraction: "#ffff00",
    cafe: "#ff9900",
    hidden_gem: "#ff0055"
  };
  const color = colors[type] || "#ffffff";
  return L.divIcon({
    className: "custom-glow-icon",
    html: `<div class="marker-glow" style="--marker-color: ${color};"></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
};

function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.flyTo(center, 13, { duration: 2 });
  }, [center, map]);
  return null;
}

const LeafletMap = ({ center, places, onPlaceSelect, tileUrl, tileKey }) => {
  const url = tileUrl || "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
  const attribution = tileKey === "satellite"
    ? "&copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX"
    : tileKey === "street"
    ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    : '&copy; <a href="https://carto.com/">CartoDB</a>';

  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ height: "100%", width: "100%", borderRadius: "16px" }}
      zoomControl={true}
    >
      <TileLayer key={tileKey || "dark"} attribution={attribution} url={url} />
      <MapUpdater center={center} />
      
      <Marker position={center} icon={createIcon("destination")}>
        <Popup className="glass-popup">
          <div className="popup-content">
            <h4>📍 Destination</h4>
            <p className="type-badge">SEARCH CENTER</p>
          </div>
        </Popup>
      </Marker>

      {places.map((place) => (
        <Marker
          key={place.id}
          position={[place.lat, place.lon]}
          icon={createIcon(place.type)}
          eventHandlers={{ click: () => onPlaceSelect(place) }}
        >
          <Popup className="glass-popup">
            <div className="popup-content">
              <h4>{place.name}</h4>
              <p className="type-badge">{place.type.replace('_', ' ')}</p>
            </div>
          </Popup>
        </Marker>
      ))}

      {places.length > 0 && (
        <Polyline
          positions={[center, ...places.map(p => [p.lat, p.lon])]}
          color="#00ffff"
          weight={2}
          dashArray="6, 10"
          opacity={0.6}
        />
      )}
    </MapContainer>
  );
};

export default LeafletMap;
