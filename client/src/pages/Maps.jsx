import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import LeafletMap from "../components/LeafletMap";
import "../styles/maps.css";

const Maps = () => {
  const [searchParams] = useSearchParams();
  
  const getLatestTripDestination = () => {
    try {
      const tripsData = localStorage.getItem("trips");
      if (tripsData) {
        const trips = JSON.parse(tripsData);
        if (trips.length > 0) {
          const sortedTrips = trips.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          if (sortedTrips[0].destination) return sortedTrips[0].destination;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return "New Delhi, India";
  };

  const initialDestination = searchParams.get("destination") || getLatestTripDestination();
  
  const [searchQuery, setSearchQuery] = useState(initialDestination);
  const [position, setPosition] = useState([28.6139, 77.2090]); // Default New Delhi
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("attraction");
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [exploreMode, setExploreMode] = useState(false);
  const [currentSwipeIndex, setCurrentSwipeIndex] = useState(0);
  const [tileLayer, setTileLayer] = useState('dark');

  const TILE_LAYERS = {
    dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    street: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
  };

  const FILTER_META = {
    attraction: { icon: '🏛️', label: 'Attractions' },
    restaurant: { icon: '🍽️', label: 'Restaurants' },
    cafe: { icon: '☕', label: 'Cafes' },
    hotel: { icon: '🏨', label: 'Hotels' },
    hidden_gem: { icon: '💎', label: 'Hidden Gems' }
  };

  useEffect(() => {
    if (initialDestination) {
      handleSearch(initialDestination);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = async (query) => {
    if (!query) return;
    setLoading(true);
    setPlaces([]);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`
      );
      const data = await response.json();
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        setPosition([lat, lon]);
        fetchNearbyPlaces(lat, lon, filter);
      }
    } catch (error) {
      console.error("Nominatim search failed", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchNearbyPlaces = async (lat, lon, type) => {
    setLoading(true);
    setFilter(type);
    setCurrentSwipeIndex(0);
    
    const typeMap = {
      restaurant: '[amenity=restaurant]',
      hotel: '[tourism=hotel]',
      cafe: '[amenity=cafe]',
      attraction: '[tourism=attraction]',
      hidden_gem: '[tourism=viewpoint]'
    };

    const overpassQuery = `[out:json];node${typeMap[type] || '[tourism=attraction]'}(around:5000,${lat},${lon});out 20;`;

    try {
      const response = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: overpassQuery,
      });
      const data = await response.json();
      
      const newPlaces = data.elements
        .filter((el) => el.tags && el.tags.name)
        .map((el) => {
          return {
            id: el.id,
            lat: el.lat,
            lon: el.lon,
            name: el.tags.name,
            type: type,
            tags: el.tags
          };
        });
      setPlaces(newPlaces);
    } catch (error) {
      console.error("Overpass API failed", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToItinerary = (place) => {
    try {
      const tripsData = localStorage.getItem("trips");
      if (!tripsData) {
        alert("No active trip found. Please generate a trip in the Planner first.");
        return;
      }
      const trips = JSON.parse(tripsData);
      if (trips.length === 0) {
        alert("No active trip found. Please generate a trip in the Planner first.");
        return;
      }
      
      const sortedTrips = trips.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      const latestTrip = sortedTrips[0];
      
      if (!latestTrip.nearbyPlaces) {
        latestTrip.nearbyPlaces = [];
      }
      
      const placeString = `${place.name} (${place.type.replace('_', ' ')})`;
      if (!latestTrip.nearbyPlaces.includes(placeString)) {
        latestTrip.nearbyPlaces.push(placeString);
        localStorage.setItem("trips", JSON.stringify(trips));
        alert(`${place.name} has been added to your latest trip to ${latestTrip.destination}!`);
      } else {
        alert(`${place.name} is already in your itinerary.`);
      }
    } catch (e) {
      console.error(e);
      alert("Failed to add to itinerary.");
    }
  };

  return (
    <div className="maps-layout">
      {/* LEFT PANEL */}
      <motion.div 
        className="maps-sidebar glass"
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
      >
        <div className="sidebar-header">
          <h2 className="futuristic-title">🗺️ Command Center</h2>
          <p style={{ color: '#8892b0', fontSize: '0.8rem', margin: 0 }}>AI-Powered Cinematic Navigation</p>
        </div>

        <div className="search-box">
          <input
            type="text"
            className="futuristic-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
            placeholder="Search any city or place..."
          />
          <button className="futuristic-btn" onClick={() => handleSearch(searchQuery)}>
            {loading ? '⏳ Scanning...' : '🔍 Search'}
          </button>
        </div>

        {/* Tile Layer Switcher */}
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#667', marginBottom: '8px' }}>Map Style</h3>
          <div style={{ display: 'flex', gap: '6px' }}>
            {Object.keys(TILE_LAYERS).map(t => (
              <button
                key={t}
                onClick={() => setTileLayer(t)}
                style={{
                  flex: 1, padding: '7px 4px', fontSize: '0.75rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, textTransform: 'capitalize', border: '1px solid', transition: 'all 0.2s',
                  background: tileLayer === t ? 'rgba(0,212,255,0.2)' : 'rgba(255,255,255,0.04)',
                  borderColor: tileLayer === t ? '#00d4ff' : 'rgba(255,255,255,0.1)',
                  color: tileLayer === t ? '#00d4ff' : '#888'
                }}
              >{t === 'dark' ? '🌑 Dark' : t === 'satellite' ? '🛰️ Sat' : '🗺️ Street'}</button>
            ))}
          </div>
        </div>

        <div className="filters">
          <h3>Explore Nearby</h3>
          <div className="filter-grid">
            {Object.entries(FILTER_META).map(([f, meta]) => (
              <button 
                key={f}
                className={`filter-btn ${filter === f ? 'active' : ''}`}
                onClick={() => fetchNearbyPlaces(position[0], position[1], f)}
              >
                {meta.icon} {meta.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        {places.length > 0 && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', padding: '10px 12px', background: 'rgba(0,212,255,0.06)', borderRadius: '10px', border: '1px solid rgba(0,212,255,0.15)' }}>
            <span style={{ fontSize: '0.8rem', color: '#00d4ff' }}>✅ {places.length} places found</span>
            <span style={{ fontSize: '0.8rem', color: '#667', marginLeft: 'auto' }}>within 5km</span>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <h3 style={{ margin: 0, fontSize: '0.85rem', color: '#aaa', textTransform: 'uppercase', letterSpacing: '1px' }}>Results</h3>
          <button 
            onClick={() => setExploreMode(!exploreMode)} 
            className="btn-secondary small" 
            style={{ fontSize: '0.75rem', padding: '4px 10px' }}
          >
            {exploreMode ? '📋 List' : '🃏 Swipe'}
          </button>
        </div>

        <div className="recommendations-list" style={exploreMode ? { overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' } : {}}>
          <AnimatePresence>
            {!exploreMode ? (
              places.map((p, i) => (
                <motion.div
                  key={p.id}
                  className={`place-card ${selectedPlace?.id === p.id ? 'active' : ''}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setSelectedPlace(p)}
                >
                  <h4>{p.name}</h4>
                  <span className="type-tag">{p.type.replace('_', ' ')}</span>
                </motion.div>
              ))
            ) : (
              places.length > 0 && currentSwipeIndex < places.length && (
                <motion.div 
                  key={places[currentSwipeIndex].id}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ x: -100, opacity: 0 }}
                  className="glass-premium"
                  style={{ width: '100%', height: '250px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', borderRadius: '16px', padding: '20px', textAlign: 'center', position: 'relative' }}
                >
                  <h3 style={{ marginBottom: '10px', fontSize: '1.4rem' }}>{places[currentSwipeIndex].name}</h3>
                  <span className="type-tag" style={{ marginBottom: '20px' }}>{places[currentSwipeIndex].type.replace('_', ' ')}</span>
                  
                  <div style={{ display: 'flex', gap: '20px', width: '100%', justifyContent: 'center', marginTop: 'auto' }}>
                    <button 
                      onClick={() => setCurrentSwipeIndex(prev => prev + 1)}
                      style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'rgba(255, 95, 95, 0.2)', border: '1px solid #ff5f5f', color: '#ff5f5f', fontSize: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    >
                      ✕
                    </button>
                    <button 
                      onClick={() => {
                        handleAddToItinerary(places[currentSwipeIndex]);
                        setCurrentSwipeIndex(prev => prev + 1);
                      }}
                      style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'rgba(74, 222, 128, 0.2)', border: '1px solid #4ade80', color: '#4ade80', fontSize: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    >
                      ❤️
                    </button>
                  </div>
                  <button 
                    onClick={() => setSelectedPlace(places[currentSwipeIndex])}
                    style={{ position: 'absolute', top: '10px', right: '10px', background: 'transparent', border: 'none', color: '#00d4ff', cursor: 'pointer', fontSize: '0.8rem', textDecoration: 'underline' }}
                  >
                    View on map
                  </button>
                </motion.div>
              )
            )}
            {exploreMode && currentSwipeIndex >= places.length && places.length > 0 && (
              <div style={{ textAlign: 'center', padding: '20px', color: '#a0aec0' }}>You've seen all recommendations in this category!</div>
            )}
            {!loading && places.length === 0 && (
              <p style={{ color: '#888', fontSize: '0.9rem', textAlign: 'center', marginTop: '20px', width: '100%' }}>
                No places found. Try another category.
              </p>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* MAP CONTAINER */}
      <div className="maps-container">
        <LeafletMap 
          center={position} 
          places={places} 
          onPlaceSelect={(p) => setSelectedPlace(p)}
          tileUrl={TILE_LAYERS[tileLayer]}
          tileKey={tileLayer}
        />
        
        {loading && (
          <div className="map-loader">
            <div className="shimmer"></div>
            <span>Establishing link...</span>
          </div>
        )}
      </div>

      {/* RIGHT PANEL (Details) */}
      <AnimatePresence>
        {selectedPlace && (
          <motion.div 
            className="maps-detail-panel glass"
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 100, opacity: 0 }}
          >
            <button className="close-btn" onClick={() => setSelectedPlace(null)}>×</button>
            <h3>{selectedPlace.name}</h3>
            <p className="detail-type">{selectedPlace.type.replace('_', ' ').toUpperCase()}</p>
            
            <div className="detail-info">
              {selectedPlace.tags.opening_hours && (
                <p><strong>Hours:</strong> {selectedPlace.tags.opening_hours}</p>
              )}
              {selectedPlace.tags.website && (
                <p><strong>Website:</strong> <a href={selectedPlace.tags.website} target="_blank" rel="noreferrer">Visit</a></p>
              )}
              {selectedPlace.tags.cuisine && (
                <p><strong>Cuisine:</strong> {selectedPlace.tags.cuisine}</p>
              )}
            </div>

            <button className="futuristic-btn mt-4 w-full" onClick={() => handleAddToItinerary(selectedPlace)}>Add to Itinerary</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Maps;
