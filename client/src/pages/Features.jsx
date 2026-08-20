import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { fetchFeatures } from "../services/api";
import "./Features.css";

const fallbackCatalog = [
  { id: "flights", label: "Flights", description: "Book flights for your journey.", type: "booking" },
  { id: "hotels", label: "Hotels", description: "Find stays by area, price, rating, and fee visibility.", type: "booking" },
  { id: "bikes", label: "Bike Rental", description: "Rent a bike for local travel.", type: "booking" },
  { id: "cars", label: "Car Rental", description: "Rent a car for your journey.", type: "booking" },
  { id: "bus", label: "Bus Booking", description: "Book bus tickets.", type: "booking" },
  { id: "train", label: "Train Booking", description: "Book train tickets.", type: "booking" },
  { id: "budget", label: "Budget prediction", description: "Estimate total trip range before planning.", type: "pricing" },
  { id: "hidden-gems", label: "Hidden gems", description: "Add lesser-known places around main sights.", type: "curation" },
];

const Features = () => {
  const location = useLocation();
  const trip = location.state?.trip; // Retrieve trip passed from Planner

  const [features, setFeatures] = useState(fallbackCatalog);
  const [status, setStatus] = useState("loading");

  // State for search results
  const [searchResults, setSearchResults] = useState({});
  const [loadingType, setLoadingType] = useState(null);

  useEffect(() => {
    const loadFeatures = async () => {
      try {
        await fetchFeatures();
        setFeatures(fallbackCatalog);
        setStatus("ready");
      } catch (error) {
        setFeatures(fallbackCatalog);
        setStatus("offline");
      }
    };

    loadFeatures();
  }, []);

  // Function to search and show available options
  const handleSearch = async (type) => {
    setLoadingType(type);
    try {
      const dest = trip?.destination || "Your Destination";
      const travelers = trip ? (trip.travelers || 2) : 1;
      
      const response = await fetch(`/api/travel-options/${type}?destination=${encodeURIComponent(dest)}&travelers=${travelers}`);
      if (response.ok) {
        const data = await response.json();
        setSearchResults(prev => ({ ...prev, [type]: data.options }));
      } else {
        setSearchResults(prev => ({ ...prev, [type]: [] }));
      }
    } catch (error) {
      console.error("Error fetching options", error);
      setSearchResults(prev => ({ ...prev, [type]: [] }));
    } finally {
      setLoadingType(null);
    }
  };

  const renderFeatureForm = (id) => {
    switch(id) {
      case 'hotels':
        return (
          <div className="feature-form">
            {/* Prefill data based on the saved trip */}
            <input type="text" defaultValue={trip?.destination || ""} placeholder="Destination City" />
            <input type="number" defaultValue={trip?.days || 1} placeholder="Number of days" min="1" />
            <select>
              <option value="">Room Type</option>
              <option value="single">Single</option>
              <option value="double">Double</option>
              <option value="suite">Suite</option>
            </select>
            <button className="book-btn" onClick={() => handleSearch("hotels")}>
              {loadingType === "hotels" ? "Searching..." : "Search Hotels"}
            </button>
            {/* Show dynamic results */}
            {searchResults.hotels && (
              <div className="results-list">
                {searchResults.hotels.map(h => (
                  <div key={h.id} className="result-item">
                    <strong>{h.name} ({h.rating}⭐)</strong>
                    <p>₹{h.transparentPricing.total} total</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      case 'bikes':
        return (
          <div className="feature-form">
            <input type="text" defaultValue={trip?.destination || ""} placeholder="City" />
            <select>
              <option value="">Select Bike Type</option>
              <option value="scooter">Scooter</option>
              <option value="sport">Sport Bike</option>
              <option value="cruiser">Cruiser</option>
            </select>
            <input type="number" defaultValue={trip?.days || 1} placeholder="Rental days" min="1" />
            <button className="book-btn" onClick={() => handleSearch("bikes")}>
              {loadingType === "bikes" ? "Searching..." : "Search Bikes"}
            </button>
            {searchResults.bikes && (
              <div className="results-list">
                {searchResults.bikes.map(b => (
                  <div key={b.id} className="result-item">
                    <strong>{b.provider} - {b.vehicle}</strong>
                    <p>₹{b.transparentPricing.total} / day</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      case 'cars':
        return (
          <div className="feature-form">
            <input type="text" defaultValue={trip?.destination || ""} placeholder="City" />
            <select>
              <option value="">Select Car Type</option>
              <option value="sedan">Sedan</option>
              <option value="suv">SUV</option>
              <option value="luxury">Luxury</option>
            </select>
            <input type="number" defaultValue={trip?.days || 1} placeholder="Rental days" min="1" />
            <button className="book-btn" onClick={() => handleSearch("cabs")}>
              {loadingType === "cabs" ? "Searching..." : "Search Cabs"}
            </button>
            {searchResults.cabs && (
              <div className="results-list">
                {searchResults.cabs.map(c => (
                  <div key={c.id} className="result-item">
                    <strong>{c.provider} - {c.vehicle}</strong>
                    <p>₹{c.transparentPricing.total} / day</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      case 'bus':
        return (
          <div className="feature-form">
            <input type="text" placeholder="From (City)" />
            <input type="text" defaultValue={trip?.destination || ""} placeholder="To (City)" />
            <input type="number" placeholder="Number of seats" min="1" />
            <button className="book-btn" onClick={() => handleSearch("buses")}>
              {loadingType === "buses" ? "Searching..." : "Search Buses"}
            </button>
            {searchResults.buses && (
              <div className="results-list">
                {searchResults.buses.map(b => (
                  <div key={b.id} className="result-item">
                    <strong>{b.operator} - {b.class}</strong>
                    <p>₹{b.transparentPricing.total} ({b.duration})</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      case 'train':
        return (
          <div className="feature-form">
            <input type="text" placeholder="From (Station)" />
            <input type="text" defaultValue={trip?.destination || ""} placeholder="To (Station)" />
            <input type="number" placeholder="Number of seats" min="1" />
            <button className="book-btn" onClick={() => handleSearch("trains")}>
              {loadingType === "trains" ? "Searching..." : "Search Trains"}
            </button>
            {searchResults.trains && (
              <div className="results-list">
                {searchResults.trains.map(t => (
                  <div key={t.id} className="result-item">
                    <strong>{t.operator} - {t.class}</strong>
                    <p>₹{t.transparentPricing.total} ({t.duration})</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      case 'flights':
        return (
          <div className="feature-form">
            <input type="text" placeholder="Departure Airport" />
            <input type="text" defaultValue={trip?.destination || ""} placeholder="Destination Airport" />
            <input type="number" placeholder="Passengers" min="1" />
            <button className="book-btn" onClick={() => handleSearch("flights")}>
              {loadingType === "flights" ? "Searching..." : "Search Flights"}
            </button>
            {searchResults.flights && (
              <div className="results-list">
                {searchResults.flights.map(f => (
                  <div key={f.id} className="result-item">
                    <strong>{f.provider} ({f.route})</strong>
                    <p>₹{f.transparentPricing.total} ({f.duration})</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <main className="features-page">
      <section className="features-hero glass">
        <p className="eyebrow">TripGenie feature desk</p>
        <h1>Select the travel powers you want in the plan.</h1>
        <p className="features-sub">Harnessing Gemini 3.0 to find the best routes, stays, and hidden gems for your journey.</p>
        {trip ? (
          <p style={{color: "#67E8F9"}}>
            <strong>Trip Details Loaded:</strong> Planning for <strong>{trip.destination}</strong> for {trip.days} days.
          </p>
        ) : (
          <p>
            These same options appear inside Planner before generation, so your
            journey can include bookings, safety, pricing, language, community,
            games, offline mode, and hidden-gem recommendations.
          </p>
        )}
        {status === "offline" && <p className="form-error">Server feature API unavailable. Showing local fallback.</p>}
      </section>

      <section className="feature-grid">
        {features.map((feature) => (
          <article className="feature-card" key={feature.id}>
            <span>{feature.type}</span>
            <h2>{feature.label}</h2>
            <p>{feature.description}</p>
            {renderFeatureForm(feature.id)}
          </article>
        ))}
      </section>
    </main>
  );
};

export default Features;
