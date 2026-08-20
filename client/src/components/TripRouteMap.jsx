import React, { useEffect, useState, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default Leaflet icon not showing correctly in React
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
});
L.Marker.prototype.options.icon = DefaultIcon;

const TripRouteMap = ({ destination, destCoords, itinerary }) => {
  const [center, setCenter] = useState([20, 0]);
  const [loading, setLoading] = useState(true);
  const [routePoints, setRoutePoints] = useState([]);

  useEffect(() => {
    try {
      // Use the destination coordinates provided by the backend (Geoapify)
      const lat = destCoords && destCoords.lat ? destCoords.lat : 20;
      const lon = destCoords && destCoords.lon ? destCoords.lon : 0;
      setCenter([lat, lon]);

      // Simulate a route based on the itinerary days (game-like map)
      const points = [];
      
      if (itinerary && Array.isArray(itinerary)) {
        itinerary.forEach((day, dayIdx) => {
          if (day.places && Array.isArray(day.places)) {
            day.places.forEach((place) => {
              if (place.coords && place.coords.lat && place.coords.lon) {
                points.push({
                  position: [place.coords.lat, place.coords.lon],
                  label: `${place.name} (Day ${day.day || dayIdx + 1})`
                });
              }
            });
          }
        });
      }

      if (points.length === 0) {
        // Fallback if no real coordinates are available
        const daysCount = itinerary ? itinerary.length : 3;
        for (let i = 0; i < daysCount; i++) {
          const offsetLat = lat + (Math.random() - 0.5) * 0.05;
          const offsetLon = lon + (Math.random() - 0.5) * 0.05;
          points.push({
            position: [offsetLat, offsetLon],
            label: itinerary[i]?.title || `Day ${i + 1}`
          });
        }
        points.sort((a, b) => a.position[1] - b.position[1]);
      }
      
      setRoutePoints(points);
    } catch (err) {
      console.error("Map load error", err);
    } finally {
      setLoading(false);
    }
  }, [destination, destCoords, itinerary]);

  const polylinePositions = useMemo(() => {
    return routePoints.map(p => p.position);
  }, [routePoints]);

  if (loading) {
    return <div className="map-widget" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)' }}>Loading Route...</div>;
  }

  return (
    <div className="map-widget" style={{ height: "300px", borderRadius: "16px", overflow: "hidden", position: "relative" }}>
      <MapContainer center={center} zoom={11} style={{ height: "100%", width: "100%" }} scrollWheelZoom={false}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />
        
        {routePoints.map((point, idx) => (
          <Marker key={idx} position={point.position}>
            <Popup>
              <strong>{point.label}</strong><br />
              Stop {idx + 1}
            </Popup>
          </Marker>
        ))}

        {routePoints.length > 1 && (
          <Polyline 
            positions={polylinePositions} 
            color="#8B5CF6" 
            weight={4} 
            dashArray="10, 10" 
            className="route-path-animation"
          />
        )}
      </MapContainer>
      <style>{`
        .route-path-animation {
          animation: dash 20s linear infinite;
        }
        @keyframes dash {
          to {
            stroke-dashoffset: -1000;
          }
        }
      `}</style>
    </div>
  );
};

export default TripRouteMap;
