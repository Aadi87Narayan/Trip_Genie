import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MyTrips.css";

const MyTrips = () => {
  const navigate = useNavigate();
  // State to hold saved trips
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    // Load trips from local storage
    // Ensure recent trips lie on the top by sorting by createdAt descending (latest first)
    const data = JSON.parse(localStorage.getItem("trips")) || [];
    const sortedTrips = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setTrips(sortedTrips);
  }, []);

  // Function to delete a saved trip
  const deleteTrip = (id) => {
    const updated = trips.filter((t) => t.id !== id);
    setTrips(updated);
    localStorage.setItem("trips", JSON.stringify(updated));
  };

  // Function to share a saved trip
  const shareTrip = (trip) => {
    const tripDetails = `My upcoming trip to ${trip.destination}!\nDuration: ${trip.days} Days\nBudget: ₹${trip.calculatedBudget}\n\nGenerated via TripGenie 🌍`;
    if (navigator.share) {
      navigator.share({
        title: `Trip to ${trip.destination}`,
        text: tripDetails,
        url: window.location.href,
      }).catch((err) => console.log("Error sharing", err));
    } else {
      navigator.clipboard.writeText(tripDetails);
      alert("Trip details copied to clipboard! Share it anywhere.");
    }
  };

  const viewTripDetails = (trip) => {
    // Navigate to features or planner with the trip data
    // We'll go to planner and pass the trip data as state so it can render step 6
    navigate("/planner", { state: { savedTrip: trip } });
  };

  return (
    <main className="my-trips-page">
      <section className="trips-hero">
        <p className="eyebrow">Your Memories & Future Journeys</p>
        <h1>My Travel Vault</h1>
        <p>Access your saved itineraries, generated plans, and travel dreams.</p>
      </section>

      <section className="trips-container">
        {trips.length === 0 ? (
          <div className="empty-trips glass">
            <h2>No trips planned yet.</h2>
            <p>Your magic lamp is waiting. Start a new journey!</p>
            <button className="btn-glow" onClick={() => navigate("/planner")}>
              Plan a Trip
            </button>
          </div>
        ) : (
          <div className="trips-grid">
            {trips.map((trip) => (
              <div key={trip.id} className="trip-card glass">
                <div className="trip-card-image" style={{ 
                  backgroundImage: `url(${trip.images?.[0]?.url || `https://loremflickr.com/800/600/${encodeURIComponent(trip.destination || 'travel')}`})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  minHeight: '200px',
                  borderRadius: '16px 16px 0 0',
                  position: 'relative'
                }}>
                  <div className="trip-destination-badge">
                    {trip.destination || "Unknown"}
                  </div>
                </div>
                <div className="trip-card-content">
                  <div className="trip-summary">
                    <p><strong>Duration:</strong> {trip.days} Days</p>
                    <p><strong>Budget:</strong> ₹{trip.calculatedBudget?.toLocaleString() || "N/A"}</p>
                    <p><strong>Saved on:</strong> {new Date(trip.createdAt).toLocaleDateString()}</p>
                    {trip.route && (
                      <p className="trip-route-snippet">
                        {trip.route.substring(0, 80)}...
                      </p>
                    )}
                  </div>
                  <div className="trip-actions">
                    <button className="btn-glow small" onClick={() => viewTripDetails(trip)}>View Details</button>
                    <button className="btn-secondary small" onClick={() => shareTrip(trip)}>Share</button>
                    <button
                      className="delete-trip-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm("Delete this magical trip?")) {
                          deleteTrip(trip.id);
                        }
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default MyTrips;
