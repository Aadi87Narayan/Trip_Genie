import React, { useEffect, useMemo, useState } from "react";
import { searchPlace } from "../services/api";

const DEFAULT_LOCATION = {
  name: "New Delhi, India",
  lat: 28.6139,
  lon: 77.209,
};

const WORLD_LOCATION = {
  name: "Earth",
  lat: 20,
  lon: 0,
};

const buildMapUrl = ({ lat, lon }, visual) => {
  const latitude = Number(lat);
  const longitude = Number(lon);
  const spread = visual ? 70 : 0.08;
  const bbox = [
    longitude - spread,
    latitude - spread,
    longitude + spread,
    latitude + spread,
  ].join(",");
  const marker = visual ? "" : `&marker=${latitude},${longitude}`;

  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik${marker}`;
};

const MapPreview = ({ query, title = "Map", compact = false, visual = false }) => {
  const [place, setPlace] = useState(visual ? WORLD_LOCATION : DEFAULT_LOCATION);
  const [status, setStatus] = useState("idle");
  const searchText = query?.trim();

  useEffect(() => {
    if (visual) {
      setPlace(WORLD_LOCATION);
      setStatus("ready");
      return;
    }

    if (!searchText) {
      setPlace(DEFAULT_LOCATION);
      setStatus("idle");
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setStatus("loading");

      try {
        const response = await searchPlace(searchText);
        const data = response.data;

        if (data) {
          setPlace({
            name: data.name,
            lat: data.latitude,
            lon: data.longitude,
          });
          setStatus("ready");
        } else {
          setStatus("empty");
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          setStatus("error");
        }
      }
    }, 450);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchText, visual]);

  const mapUrl = useMemo(() => buildMapUrl(place, visual), [place, visual]);
  const openMapUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(
    searchText || place.name
  )}`;

  if (visual) {
    return (
      <div className="map-visual">
        <iframe src={mapUrl} title="world map visual" loading="lazy" />
        <div className="map-glow"></div>
      </div>
    );
  }

  return (
    <section className={`map-preview ${compact ? "map-preview-compact" : ""}`}>
      <div className="map-header">
        <div>
          <p className="eyebrow">{title}</p>
          <h3>{searchText || place.name}</h3>
        </div>

        <a href={openMapUrl} target="_blank" rel="noreferrer">
          Open Map
        </a>
      </div>

      <div className="map-frame">
        {status === "loading" && <div className="map-status">Finding location...</div>}
        {status === "empty" && <div className="map-status">No matching location found.</div>}
        {status === "error" && <div className="map-status">Map search is unavailable.</div>}

        <iframe
          src={mapUrl}
          title={`${searchText || place.name} map`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      <p className="map-caption">{place.name}</p>
    </section>
  );
};

export default MapPreview;
