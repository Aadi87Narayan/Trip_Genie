import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FlipText } from "../components/ui/flip-text";
import { generateTrip as apiGenerateTrip, fetchWeather } from "../services/api";
import TripRouteMap from "../components/TripRouteMap";
import "./Planner.css";

const Planner = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Load saved trip if navigating from My Trips
  useEffect(() => {
    if (location.state?.savedTrip) {
      setTripPlan(location.state.savedTrip);
      setDestinations([{ id: 1, text: location.state.savedTrip.destination }]);
      setStep(5);
    } else if (location.state?.prefillDestination) {
      setDestinations([{ id: 1, text: location.state.prefillDestination }]);
    }
  }, [location.state]);

  // Local state for sleek 4-step wizard
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Stores the final generated itinerary
  const [tripPlan, setTripPlan] = useState(null);

  // Form State
  const [destinations, setDestinations] = useState([{ id: 1, text: "" }]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currency, setCurrency] = useState("USD");
  
  // Computed destination string for backend compatibility
  const destination = destinations.map(d => d.text).filter(Boolean).join(" -> ");
  
  const [travelers, setTravelers] = useState({ adults: 2, children: 0, seniors: 0 });
  const [pace, setPace] = useState("Balanced");
  const [budget, setBudget] = useState("Mid-range");
  const [features, setFeatures] = useState(["hidden-gems"]);
  const [isListening, setIsListening] = useState(false);
  const [exampleIdx, setExampleIdx] = useState(0);
  const [showShareModal, setShowShareModal] = useState(false);
  const [liveWeather, setLiveWeather] = useState(null);
  
  // Debounced weather fetch for Step 1
  useEffect(() => {
    if (step === 1 && destinations[0]?.text.length > 2) {
      const timer = setTimeout(async () => {
        try {
          const res = await fetchWeather(destinations[0].text);
          if (res.data?.forecast?.current) {
            setLiveWeather({
              temp: res.data.forecast.current.temperature_2m,
              code: res.data.forecast.current.weather_code
            });
          }
        } catch (e) { setLiveWeather(null); }
      }, 800);
      return () => clearTimeout(timer);
    } else {
      setLiveWeather(null);
    }
  }, [destinations, step]);

  const weatherCodeLabels = {
    0: "☀️ Clear", 1: "🌤️ Mostly Clear", 2: "⛅ Partly Cloudy", 3: "☁️ Cloudy",
    45: "🌫️ Fog", 48: "🌫️ Rime fog", 51: "🌧️ Drizzle", 53: "🌧️ Drizzle", 55: "🌧️ Heavy Drizzle",
    61: "🌧️ Light Rain", 63: "🌧️ Rain", 65: "🌧️ Heavy Rain", 71: "❄️ Light Snow", 
    73: "❄️ Snow", 75: "❄️ Heavy Snow", 80: "🌧️ Light Showers", 81: "🌧️ Showers", 
    82: "🌧️ Heavy Showers", 95: "⛈️ Thunderstorm"
  };

  const getWeatherEmoji = (code) => {
    if (code === 0) return "☀️";
    if (code <= 3) return "☁️";
    if (code <= 65) return "🌧️";
    if (code <= 75) return "❄️";
    if (code <= 82) return "🌧️";
    if (code === 95) return "⛈️";
    return "⛅";
  };

  const EXAMPLES = [
    '"e.g. Paris , France "',
    '"e.g. London , United kingdom"',
    '"e.g. Tokyo , Japan"',
    '"e.g. Bali, Indonesia"',
    '"e.g. e.g. New York , Usa"',
    '"e.g. Delhi, India"',
    '"e.g. Rome, Italy"' 
  ];

  useEffect(() => {
    if (step === 1) {
      const id = setInterval(() => {
        setExampleIdx(prev => (prev + 1) % EXAMPLES.length);
      }, 4000);
      return () => clearInterval(id);
    }
  }, [step, EXAMPLES.length]);

  const handleNext = () => setStep(prev => Math.min(prev + 1, 4));
  const handlePrev = () => setStep(prev => Math.max(prev - 1, 1));

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      if (step < 4) handleNext();
      else if (step === 4) generateTrip();
    }
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser. Please use Chrome.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setDestinations([{ id: Date.now(), text: transcript }]);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    
    recognition.start();
  };

  // Function to save the generated trip and navigate to features
  const handleSaveTrip = () => {
    const newTrip = {
      ...tripPlan,
      id: Date.now(),
      createdAt: new Date().toISOString() // Save timestamp for sorting
    };
    const existingTrips = JSON.parse(localStorage.getItem("trips")) || [];
    localStorage.setItem("trips", JSON.stringify([...existingTrips, newTrip]));
    
    // Redirect to features page to fill necessary details and load real options
    navigate("/features", { state: { trip: newTrip } });
  };

  const [adjustText, setAdjustText] = useState("");

  const handleAdjust = async () => {
    if (!adjustText.trim()) return;
    setFeatures([...features, adjustText]);
    setStep(4);
    setTimeout(() => {
      generateTrip();
    }, 500);
  };

  // Main function to call backend AI generation and process the results
  const generateTrip = async () => {
    if (!destination.trim()) {
      setError("Please specify your destination.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      let days = 7;
      if (startDate && endDate) {
        const diffTime = Math.abs(new Date(endDate) - new Date(startDate));
        days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 7;
      }
      
      const headCount = travelers.adults + travelers.children + travelers.seniors;
      const enrichedDestination = `${destination} for ${days} days for ${headCount} people`;

      const basePerDay = budget === "Luxury" ? 15000 : budget === "Mid-range" ? 8000 : 3000;
      const calculatedBudget = basePerDay * days * headCount;

      const response = await apiGenerateTrip({
        destination: enrichedDestination,
        days: days,
        pace,
        budget,
        features
      });

      const data = response.data;
      
      if (data && data.itinerary) {
        const exactDaysItinerary = Array.from({ length: days }, (_, i) => {
          const existingDay = data.itinerary.days[i] || {};
          return {
            day: i + 1,
            title: existingDay.title || `Day ${i + 1}`,
            theme: existingDay.theme || "",
            places: existingDay.places || [],
            route_between: existingDay.route_between || "",
            meal_suggestion: existingDay.meal_suggestion || "",
            estimated_cost: existingDay.estimated_cost || "",
            m: existingDay.morning || existingDay.m || "",
            a: existingDay.afternoon || existingDay.a || "",
            e: existingDay.evening || existingDay.e || ""
          };
        });

        setTripPlan({
          destination: data.itinerary.destination || destination,
          country: data.itinerary.country || "",
          days: days,
          route: data.itinerary.route || "Flight to destination, local transport thereafter.",
          nearbyPlaces: data.itinerary.nearby_places || [],
          highlights: data.itinerary.highlights || [],
          neighborhoods: data.itinerary.neighborhoods || [],
          calculatedBudget: calculatedBudget,
          itinerary: exactDaysItinerary,
          video: data.video || null,
          weather: data.weather || null,
          destCoords: data.destCoords || null,
          isReal: data.isReal === true,
        });
        setStep(5);
      } else {
        setError("Trip genie couldn't plan this journey. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to reach the Genie. Make sure the server is awake.");
    } finally {
      setLoading(false);
    }
  };

  const renderSleekStepContent = () => {
    switch(step) {
      case 1:
        return (
          <motion.div key="step1" initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-20}}>
            <h2 className="card-header-title">📍 WHERE ARE YOU GOING?</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
              {destinations.map((dest, index) => (
                <div key={dest.id} style={{ position: "relative", display: "flex", gap: "10px", alignItems: "center" }}>
                  <div style={{ position: "relative", flex: 1 }}>
                    <input 
                      className="planner-input large-input" 
                      placeholder={index === 0 ? "  " : "Add next destination..."} 
                      value={dest.text} 
                      onChange={e => {
                        const newDests = [...destinations];
                        newDests[index].text = e.target.value;
                        setDestinations(newDests);
                      }}
                      onKeyDown={handleKeyDown}
                      style={{ paddingRight: "60px", background: "rgba(255, 255, 255, 0.05)", width: "100%", zIndex: 2 }}
                    />
                    {index === 0 && dest.text.length === 0 && (
                      <div style={{ position: "absolute", left: "22px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none", zIndex: 1, color: "rgba(255,255,255,0.4)" }}>
                        <AnimatePresence mode="wait">
                          <motion.div key={exampleIdx} initial={{opacity:0, y:5}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-5}}>
                            <FlipText style={{ fontSize: "1.3rem", fontWeight: "400" }} duration={1} delay={0}>
                              {EXAMPLES[exampleIdx]}
                            </FlipText>
                          </motion.div>
                        </AnimatePresence>
                      </div>
                    )}
                  </div>
                  {destinations.length > 1 && (
                    <button 
                      onClick={() => setDestinations(destinations.filter(d => d.id !== dest.id))}
                      style={{ background: "rgba(255,95,95,0.1)", border: "1px solid rgba(255,95,95,0.3)", color: "#ff5f5f", width: "40px", height: "40px", borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", transition: "all 0.3s" }}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button 
                onClick={() => setDestinations([...destinations, { id: Date.now(), text: "" }])}
                className="add-country-btn"
              >
                <span className="plus-icon">+</span> Add Another Country / City
              </button>
            </div>
            
            {liveWeather && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="live-weather-preview" style={{ marginTop: "15px", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px", background: "rgba(103, 232, 249, 0.1)", borderRadius: "12px", border: "1px solid rgba(103, 232, 249, 0.2)" }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: "1.5rem" }}>{getWeatherEmoji(liveWeather.code)}</span>
                  <div>
                    <p style={{ margin: 0, fontSize: "0.85rem", color: "#67E8F9", fontWeight: "600" }}>Live Weather in {destinations[0].text}</p>
                    <p style={{ margin: 0, fontSize: "1.1rem", fontWeight: "bold" }}>{Math.round(liveWeather.temp)}°C — {weatherCodeLabels[liveWeather.code] || "Clear"}</p>
                  </div>
                </div>
                <button 
                  onClick={() => navigate('/weather', { state: { destination: destinations[0].text } })}
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '6px 10px', borderRadius: '8px', fontSize: '0.75rem', cursor: 'pointer' }}
                >
                  Full Forecast →
                </button>
              </motion.div>
            )}

            <div style={{ position: "relative", marginTop: "20px", display: "flex", justifyContent: "flex-end" }}>
              <button 
                onClick={startListening} 
                title="Use Voice"
                className={`voice-orb-btn ${isListening ? 'listening' : ''}`}
              >
                <span className="mic-icon">🎙️</span>
              </button>
            </div>
            {isListening && <p style={{ color: "#f97316", fontSize: "0.85rem", marginTop: "10px", animation: "pulse 1.5s infinite" }}>Listening...</p>}
          </motion.div>
        );
      case 2:
        return (
          <motion.div key="step2" initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-20}}>
            <h2 className="card-header-title">📅 WHEN ARE YOU GOING?</h2>
            <div className="wizard-form-grid">
              <div className="input-group">
                <label>START</label>
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
              </div>
              <div className="input-group">
                <label>END</label>
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
              </div>
              <p className="form-hint">Pick a date range.</p>
              
              <div className="input-group" style={{ marginTop: "10px" }}>
                <label>TRAVELERS</label>
                <input type="number" min="1" max="20" value={travelers.adults} onChange={e => setTravelers({ ...travelers, adults: parseInt(e.target.value) || 1 })} />
              </div>
              <div className="input-group" style={{ marginTop: "10px" }}>
                <label>HOME CURRENCY</label>
                <select value={currency} onChange={e => setCurrency(e.target.value)}>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="INR">INR</option>
                  <option value="AUD">AUD</option>
                  <option value="CAD">CAD</option>
                </select>
              </div>
            </div>
          </motion.div>
        );
      case 3:
        return (
          <motion.div key="step3" initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-20}}>
            <h2 className="card-header-title">✨ WHAT IS YOUR PREFERENCE?</h2>
            
            <p className="form-hint pace-label" style={{ marginTop: 0, marginBottom: "15px" }}>Pace</p>
            <div className="options-grid">
              {["Relaxed", "Balanced", "Fast"].map(p => (
                <button key={p} className={`option-btn ${pace === p ? "active" : ""}`} onClick={() => setPace(p)}>{p}</button>
              ))}
            </div>

            <p className="form-hint budget-label" style={{ marginTop: "25px", marginBottom: "15px" }}>Budget</p>
            <div className="options-grid">
              {["Economy", "Mid-range", "Luxury"].map(b => (
                <button key={b} className={`option-btn ${budget === b ? "active" : ""}`} onClick={() => setBudget(b)}>{b}</button>
              ))}
            </div>

            <div className="locals-only-box" style={{ marginTop: "30px", padding: "20px", background: "rgba(255,255,255,0.03)", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.1)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h4 style={{ color: "#f59e0b", margin: "0 0 5px 0" }}>"Local's Only" Mode</h4>
                <p style={{ fontSize: "0.85rem", color: "#94a3b8", margin: 0 }}>Discover hidden gems & speakeasies instead of tourist traps.</p>
              </div>
              <label className="custom-switch">
                <input 
                  type="checkbox" 
                  checked={features.includes("local-secret")} 
                  onChange={(e) => setFeatures(e.target.checked ? ["local-secret"] : ["hidden-gems"])} 
                />
                <span className="switch-slider round"></span>
              </label>
            </div>
          </motion.div>
        );
      case 4:
        return (
          <motion.div key="step4" initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-20}}>
            <h2 className="card-header-title">📝 REVIEW YOUR JOURNEY</h2>
            <div className="review-card" style={{ padding: "25px", background: "rgba(255,255,255,0.03)", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.1)", color: "#e2e8f0" }}>
              <p style={{ marginBottom: "10px" }}><strong style={{ color: "#f59e0b" }}>Destination:</strong> {destination}</p>
              <p style={{ marginBottom: "10px" }}><strong style={{ color: "#f59e0b" }}>Dates:</strong> {startDate && endDate ? `${startDate} to ${endDate}` : 'Not fully selected'}</p>
              <p style={{ marginBottom: "10px" }}><strong style={{ color: "#f59e0b" }}>Travelers:</strong> {travelers.adults + travelers.children + travelers.seniors} People</p>
              <p style={{ margin: 0 }}><strong style={{ color: "#f59e0b" }}>Style:</strong> {pace} • {budget}</p>
            </div>
            
            {error && <p className="form-error" style={{color: "#ef4444", marginTop: "15px", background: "rgba(239, 68, 68, 0.1)", padding: "10px", borderRadius: "8px"}}>{error}</p>}
            
            {loading && (
              <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="ai-loading">
                <div className="custom-truck-loader">
                  <div className="ctl-scenery">
                    <div className="ctl-lamp-post"></div>
                    <div className="ctl-tree ctl-tree-1"></div>
                    <div className="ctl-tree ctl-tree-2"></div>
                  </div>
                  <div className="ctl-truck">
                    <div className="ctl-truck-cargo"></div>
                    <div className="ctl-truck-cabin">
                      <div className="ctl-truck-window"></div>
                      <div className="ctl-truck-light"></div>
                    </div>
                    <div className="ctl-wheels">
                      <div className="ctl-wheel ctl-wheel-back"></div>
                      <div className="ctl-wheel ctl-wheel-front"></div>
                    </div>
                  </div>
                  <div className="ctl-road"></div>
                </div>
                <h3 style={{ color: "#f59e0b", marginBottom: "15px", marginTop: "20px" }}>Genie is planning your magical journey...</h3>
                <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginBottom: "30px" }}>Analyzing millions of routes with advanced neural reasoning</p>
              </motion.div>
            )}
          </motion.div>
        );
      default: return null;
    }
  };

  if (step === 5 && tripPlan) {
    return (
      <main className="dashboard-page">
        <section className="dashboard-header glass">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <h1>Your Trip to {tripPlan.destination}</h1>
              {/* AI vs Fallback badge */}
              {tripPlan.isReal ? (
                <span style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  ✅ AI Generated — Real Plan
                </span>
              ) : (
                <span style={{ background: 'rgba(250, 204, 21, 0.2)', color: '#facc15', border: '1px solid #facc15', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                  ⚠️ Fallback Plan — Check server & API key
                </span>
              )}
            </div>
            <p className="eyebrow">{tripPlan.days} Days • {travelers.adults + travelers.children + travelers.seniors} People • {pace} Pace {tripPlan.country && `• ${tripPlan.country}`}</p>
          </div>
          <div className="dashboard-actions">
            <button className="btn-secondary" onClick={() => navigate('/album')}>📸 Photo Album</button>
            <button className="btn-secondary" onClick={() => setShowShareModal(true)}>Share Trip</button>
            <button className="btn-glow" onClick={handleSaveTrip}>Save & Continue</button>
          </div>
        </section>

        <AnimatePresence>
          {showShareModal && (
            <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <motion.div className="modal-content glass-premium" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} style={{ padding: '30px', borderRadius: '24px', maxWidth: '400px', width: '90%', textAlign: 'center' }}>
                <h2 style={{ marginBottom: '16px', color: '#00d4ff' }}>Share Your Magic</h2>
                <div style={{ width: '100%', height: '150px', borderRadius: '16px', overflow: 'hidden', marginBottom: '20px', position: 'relative' }}>
                  <img src={tripPlan.images?.[0]?.url || "https://images.pexels.com/photos/346885/pexels-photo-346885.jpeg"} alt="trip preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(transparent, rgba(0,0,0,0.8))', padding: '10px' }}>
                    <h4 style={{ margin: 0, color: '#fff' }}>{tripPlan.destination}</h4>
                    <span style={{ fontSize: '0.8rem', color: '#facc15' }}>{tripPlan.days} Days Itinerary</span>
                  </div>
                </div>
                <input type="text" readOnly value={`https://tripgenie.app/share/${tripPlan.id || 'abc123xyz'}`} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.05)', color: '#fff', marginBottom: '20px' }} />
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="btn-glow-premium full-width" onClick={() => { alert('Link copied!'); setShowShareModal(false); }}>Copy Link</button>
                  <button className="btn-cancel" onClick={() => setShowShareModal(false)}>Close</button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {tripPlan.video ? (
          <section className="trip-video-banner">
            <video src={tripPlan.video} autoPlay loop muted playsInline className="dashboard-hero-video" />
            <div className="video-banner-overlay"></div>
            <h2 className="video-banner-text">Exploring {tripPlan.destination}</h2>
          </section>
        ) : tripPlan.images && tripPlan.images.length > 0 && (
          <section className="trip-image-gallery">
            {tripPlan.images.map((img, idx) => (
              <div key={idx} className="trip-image-card">
                <img src={img.url} alt={img.title} loading="lazy" />
                <div className="trip-image-caption">{img.title}</div>
              </div>
            ))}
          </section>
        )}

        <section className="dashboard-layout">
          <aside className="timeline-sidebar glass">
            <h3>Itinerary Overview</h3>
            <ul className="timeline-list">
              {tripPlan.itinerary.map(day => (
                <li key={day.day}>Day {day.day}: {day.title}</li>
              ))}
            </ul>
            
            {tripPlan.nearbyPlaces && tripPlan.nearbyPlaces.length > 0 && (
              <div style={{ marginTop: "20px" }}>
                <h4 style={{ color: "#8ee4ff", marginBottom: "10px" }}>Famous Nearby Cities/Places</h4>
                <ul className="timeline-list">
                  {tripPlan.nearbyPlaces.map((place, idx) => (
                    <li key={idx}>📍 {place}</li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
          
          <div className="main-itinerary glass">
            {tripPlan.itinerary.map((day, idx) => (
              <motion.div key={idx} className="day-card" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay: idx * 0.1}}>
                <div className="day-header" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                  <span className="drag-handle" style={{ cursor: 'grab', fontSize: '1.2rem', padding: '0 8px' }} title="Drag to reorder">☰</span>
                  <span className="day-badge">Day {day.day}</span>
                  {tripPlan.weather?.daily?.weather_code?.[day.day - 1] !== undefined && (
                    <span title={weatherCodeLabels[tripPlan.weather.daily.weather_code[day.day-1]]} style={{ fontSize: '1.2rem' }}>
                      {getWeatherEmoji(tripPlan.weather.daily.weather_code[day.day-1])}
                    </span>
                  )}
                  <div>
                    <h3 style={{ margin: 0 }}>{day.title}</h3>
                    {day.theme && <p style={{ margin: 0, fontSize: '0.85rem', color: '#00d4ff' }}>🎯 {day.theme}</p>}
                  </div>
                </div>

                {/* Rich place cards from AI */}
                {day.places && day.places.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '16px' }}>
                    {day.places.map((place, pIdx) => (
                      <motion.div key={pIdx}
                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 * pIdx }}
                        style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)' }}
                      >
                        {place.photo?.url && (
                          <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
                            <img
                              src={place.photo.url}
                              alt={place.photo.alt || place.name}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              loading="lazy"
                            />
                            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(transparent, rgba(0,0,0,0.85))', padding: '16px' }}>
                              <span style={{ fontSize: '0.7rem', color: '#a0aec0' }}>📷 {place.photo.photographer}</span>
                            </div>
                            <span style={{ position: 'absolute', top: '12px', left: '12px', background: 'rgba(0,0,0,0.7)', color: '#00d4ff', padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
                              {place.type || 'Attraction'}
                            </span>
                          </div>
                        )}
                        <div style={{ padding: '16px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                            <div>
                              <h4 style={{ margin: '0 0 4px', fontSize: '1.15rem', color: '#fff' }}>{place.name}</h4>
                              {place.neighborhood && <span style={{ fontSize: '0.8rem', color: '#a0aec0' }}>📍 {place.neighborhood}</span>}
                            </div>
                            {place.coords && (
                              <a
                                href={`/#/maps?destination=${encodeURIComponent(place.name + ', ' + tripPlan.destination)}`}
                                style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', color: '#00d4ff', padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}
                              >
                                🗺️ View on Map
                              </a>
                            )}
                          </div>
                          {place.description && <p className="place-description" style={{ fontSize: '0.9rem', lineHeight: '1.6', margin: '8px 0' }}>{place.description}</p>}
                          {place.tips && (
                            <div className="place-tip" style={{ marginTop: '10px', padding: '8px 12px', borderRadius: '0 8px 8px 0' }}>
                              <span style={{ fontSize: '0.82rem' }}>💡 {place.tips}</span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}

                    {/* Route between places */}
                    {day.route_between && day.places.length > 1 && (
                      <div className="route-info" style={{ padding: '10px 16px', borderRadius: '10px', fontSize: '0.85rem' }}>
                        🚶 <strong>Route: </strong>{day.route_between}
                      </div>
                    )}

                    {/* Meal suggestion */}
                    {day.meal_suggestion && (
                      <div className="meal-suggestion" style={{ padding: '10px 16px', borderRadius: '10px', fontSize: '0.85rem' }}>
                        🍽️ <strong>Eat: </strong>{day.meal_suggestion}
                      </div>
                    )}

                    {/* Estimated cost */}
                    {day.estimated_cost && (
                      <div className="estimated-cost" style={{ padding: '8px 16px', borderRadius: '10px', fontSize: '0.82rem' }}>
                        💰 {day.estimated_cost}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Legacy fallback: morning/afternoon/evening */
                  <div className="day-content">
                    {day.m && <div className="time-block"><strong>Morning:</strong> <p>{day.m}</p></div>}
                    {day.a && <div className="time-block"><strong>Afternoon:</strong> <p>{day.a}</p></div>}
                    {day.e && <div className="time-block"><strong>Evening:</strong> <p>{day.e}</p></div>}
                  </div>
                )}
              </motion.div>
            ))}

            <div className="itinerary-refinement" style={{ marginTop: '20px', padding: '16px', borderRadius: '16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <h4 style={{ color: '#00d4ff', marginBottom: '10px' }}>Refine this Itinerary</h4>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input 
                  type="text" 
                  placeholder="e.g., Make Day 2 more relaxed..." 
                  value={adjustText}
                  onChange={e => setAdjustText(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleAdjust()}
                  style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: '#fff' }} 
                />
                <button className="btn-glow-premium" onClick={handleAdjust} style={{ padding: '0 20px', borderRadius: '8px' }}>Adjust</button>
              </div>
            </div>
          </div>

          <aside className="right-sidebar glass">
            <TripRouteMap destination={tripPlan.destination} destCoords={tripPlan.destCoords} itinerary={tripPlan.itinerary} />
            
            <div className="budget-widget">
              <h4>Estimated Budget</h4>
              <h2>₹ {tripPlan.calculatedBudget.toLocaleString("en-IN")}</h2>
              <p>Based on {budget} preferences</p>
            </div>
            
            <div className="budget-widget" style={{ marginTop: '15px' }}>
              <h4>Flight Price Indicator</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                <div style={{ flex: 1, height: '8px', background: 'linear-gradient(90deg, #4ade80, #facc15, #f87171)', borderRadius: '4px', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '-4px', left: '30%', width: '16px', height: '16px', background: '#fff', borderRadius: '50%', boxShadow: '0 0 10px rgba(0,0,0,0.5)' }}></div>
                </div>
              </div>
              <p style={{ marginTop: '8px', color: '#4ade80', fontWeight: 'bold' }}>Good time to buy</p>
            </div>

            {tripPlan.weather && (
              <div className="budget-widget" style={{ marginTop: "15px" }}>
                <h4>Weather Prediction</h4>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '2.5rem' }}>{getWeatherEmoji(tripPlan.weather.code)}</span>
                  <h2 style={{ margin: 0 }}>{Math.round(tripPlan.weather.temp)}°C</h2>
                </div>
                <p style={{ color: "#67E8F9", fontWeight: "bold" }}>{weatherCodeLabels[tripPlan.weather.code] || "Sunny"}</p>
                
                {/* Packing Intelligence */}
                <div style={{ marginTop: '15px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '10px', textAlign: 'left' }}>
                  <h5 style={{ color: '#facc15', marginBottom: '8px', fontSize: '0.8rem', textTransform: 'uppercase' }}>🧞 Genie's Packing Tip</h5>
                  <p style={{ fontSize: '0.8rem', color: '#fff', margin: 0, lineHeight: '1.4' }}>
                    {tripPlan.weather.temp > 25 ? "🕶️ It's warm! Pack light cotton clothes and sunscreen." : 
                     tripPlan.weather.temp < 15 ? "🧥 Chilly weather expected. Bring layers and a warm jacket." : 
                     "👟 Perfect walking weather. Pack comfortable sneakers."}
                    {tripPlan.weather.daily?.precipitation_probability_max?.some(p => p > 40) && " 🌧️ Also, pack an umbrella — rain is likely!"}
                  </p>
                  <button 
                    onClick={() => navigate('/weather', { state: { destination: tripPlan.destination } })}
                    style={{ marginTop: '10px', background: 'transparent', border: 'none', color: '#00d4ff', fontSize: '0.75rem', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}
                  >
                    View detailed 14-day forecast
                  </button>
                </div>
              </div>
            )}
            
            <div className="budget-widget" style={{ marginTop: "15px", textAlign: "left", padding: "15px" }}>
              <h4 style={{ color: "#67E8F9", marginBottom: "8px" }}>Travelers like you also loved</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '0.9rem', color: '#c9d3ff' }}>
                <li style={{ marginBottom: '8px' }}>⭐ {tripPlan.destination} food walking tours</li>
                <li style={{ marginBottom: '8px' }}>⭐ Sunset cruise activities</li>
                <li>⭐ Historical district photo walks</li>
              </ul>
            </div>
          </aside>
        </section>
      </main>
    );
  }

  return (
    <main className="planner-page sleek-wizard-page">
      <AnimatePresence mode="wait">
        <motion.div key="wizard" className="wizard-container" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
          
          <div className="wizard-header">
            <div className="wizard-eyebrow">PLAN YOUR TRIP</div>
            <h1 className="wizard-title">
              Tell the genie<br/>
              <span className="wish-highlight">your wish.</span>
            </h1>
            <div className="wizard-stepper">
              <div className={`step-item ${step === 1 ? 'active' : step > 1 ? 'completed' : ''}`}>01 · DESTINATION</div>
              <div className={`step-item ${step === 2 ? 'active' : step > 2 ? 'completed' : ''}`}>02 · DATES</div>
              <div className={`step-item ${step === 3 ? 'active' : step > 3 ? 'completed' : ''}`}>03 · STYLE</div>
              <div className={`step-item ${step === 4 ? 'active' : step > 4 ? 'completed' : ''}`}>04 · DETAILS</div>
            </div>
          </div>

          <div className="wizard-card glass-premium">
            <AnimatePresence mode="wait">
              {renderSleekStepContent()}
            </AnimatePresence>
            
            {!loading && step > 0 && step < 5 && (
              <div className="wizard-footer">
                <button className="wizard-btn-back" onClick={handlePrev} disabled={step === 1}>← Back</button>
                <button className="wizard-btn-continue" onClick={step === 4 ? generateTrip : handleNext}>
                  {step === 4 ? 'Generate Trip ✨' : 'Continue →'}
                </button>
              </div>
            )}
          </div>

        </motion.div>
      </AnimatePresence>
    </main>
  );
};

export default Planner;
