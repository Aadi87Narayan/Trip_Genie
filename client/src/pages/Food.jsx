import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import "./Food.css";

// ── Data ──────────────────────────────────────────────────────────────────────

const PLACES = [
  // Japan / Tokyo
  {
    id: 1, country: "japan", type: "restaurant",
    name: "Sukiyabashi Jiro", cuisine: "Fine Dining",
    rating: 4.9, priceRange: "$$$", distance: "0.4 km", waitTime: "~30 min",
    desc: "World-renowned sushi restaurant crafted by legendary master Jiro Ono.",
    img: "https://images.pexels.com/photos/1148086/pexels-photo-1148086.jpeg?auto=compress&cs=tinysrgb&w=600",
    tags: ["Sushi", "Omakase", "Michelin"],
  },
  {
    id: 2, country: "japan", type: "restaurant",
    name: "Omoide Yokocho", cuisine: "Street Food",
    rating: 4.7, priceRange: "$", distance: "1.2 km", waitTime: "~10 min",
    desc: "Narrow alleyway packed with yakitori grills and authentic local vibes.",
    img: "https://images.pexels.com/photos/196655/pexels-photo-196655.jpeg?auto=compress&cs=tinysrgb&w=600",
    tags: ["Yakitori", "Sake", "Night Food"],
  },
  {
    id: 3, country: "japan", type: "cafe",
    name: "% Arabica Kyoto", cuisine: "Specialty Coffee",
    rating: 4.8, priceRange: "$$", distance: "2.1 km", waitTime: "~5 min",
    desc: "Minimalist café serving world-class specialty coffee with mountain views.",
    img: "https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=600",
    tags: ["Coffee", "Minimal", "Instagram"],
  },
  {
    id: 4, country: "japan", type: "cafe",
    name: "Fuglen Tokyo", cuisine: "Nordic Café",
    rating: 4.6, priceRange: "$$", distance: "0.8 km", waitTime: "~5 min",
    desc: "Norwegian café culture meets Tokyo: brunch bowls and single-origin roasts.",
    img: "https://images.pexels.com/photos/1813466/pexels-photo-1813466.jpeg?auto=compress&cs=tinysrgb&w=600",
    tags: ["Brunch", "Coffee", "Cosy"],
  },
  {
    id: 5, country: "japan", type: "restaurant",
    name: "Narisawa", cuisine: "Fine Dining",
    rating: 4.8, priceRange: "$$$", distance: "1.5 km", waitTime: "~45 min",
    desc: "Innovative Satoyama cuisine showcasing Japan's rich natural terroir.",
    img: "https://images.pexels.com/photos/262047/pexels-photo-262047.jpeg?auto=compress&cs=tinysrgb&w=600",
    tags: ["Innovative", "Seasonal", "Michelin"],
  },
  {
    id: 6, country: "japan", type: "restaurant",
    name: "Afuri Ramen", cuisine: "Ramen",
    rating: 4.6, priceRange: "$", distance: "0.9 km", waitTime: "~15 min",
    desc: "Yuzu-scented shio ramen that's light, fragrant and deeply satisfying.",
    img: "https://images.pexels.com/photos/884600/pexels-photo-884600.jpeg?auto=compress&cs=tinysrgb&w=600",
    tags: ["Ramen", "Yuzu", "Japanese"],
  },
  // India
  {
    id: 7, country: "india", type: "restaurant",
    name: "Indian Accent", cuisine: "Modern Indian",
    rating: 4.9, priceRange: "$$$", distance: "0.6 km", waitTime: "~35 min",
    desc: "Award-winning restaurant reinterpreting Indian cuisine with global techniques.",
    img: "https://images.pexels.com/photos/3590401/pexels-photo-3590401.jpeg?auto=compress&cs=tinysrgb&w=600",
    tags: ["Modern", "Award", "Upscale"],
  },
  {
    id: 8, country: "india", type: "cafe",
    name: "Blue Tokai Coffee", cuisine: "Specialty Coffee",
    rating: 4.7, priceRange: "$", distance: "0.5 km", waitTime: "~5 min",
    desc: "India's finest specialty coffee roaster serving single-estate pour-overs.",
    img: "https://images.pexels.com/photos/1251175/pexels-photo-1251175.jpeg?auto=compress&cs=tinysrgb&w=600",
    tags: ["Coffee", "Specialty", "Local"],
  },
  {
    id: 9, country: "india", type: "restaurant",
    name: "Bukhara", cuisine: "North Indian",
    rating: 4.8, priceRange: "$$", distance: "1.3 km", waitTime: "~25 min",
    desc: "Legendary tandoor restaurant in Delhi, loved by world leaders since 1978.",
    img: "https://images.pexels.com/photos/1624487/pexels-photo-1624487.jpeg?auto=compress&cs=tinysrgb&w=600",
    tags: ["Tandoor", "Dal Makhni", "Classic"],
  },
  // UK / London
  {
    id: 10, country: "uk", type: "restaurant",
    name: "Dishoom", cuisine: "Bombay Café",
    rating: 4.8, priceRange: "$$", distance: "0.7 km", waitTime: "~20 min",
    desc: "Celebrating the Irani cafés of old Bombay with brilliant breakfasts and bacon naans.",
    img: "https://images.pexels.com/photos/941861/pexels-photo-941861.jpeg?auto=compress&cs=tinysrgb&w=600",
    tags: ["Brunch", "Indian Fusion", "Trendy"],
  },
  {
    id: 11, country: "uk", type: "cafe",
    name: "Monmouth Coffee", cuisine: "Specialty Coffee",
    rating: 4.7, priceRange: "$", distance: "0.4 km", waitTime: "~10 min",
    desc: "Pioneering London specialty roaster with a Borough Market outpost.",
    img: "https://images.pexels.com/photos/1251175/pexels-photo-1251175.jpeg?auto=compress&cs=tinysrgb&w=600",
    tags: ["Coffee", "Classic", "Borough Market"],
  },
  {
    id: 12, country: "uk", type: "restaurant",
    name: "Sketch London", cuisine: "Contemporary French",
    rating: 4.7, priceRange: "$$$", distance: "1.8 km", waitTime: "~40 min",
    desc: "Surreal, Instagram-worthy dining rooms with stellar French-inspired cuisine.",
    img: "https://images.pexels.com/photos/262047/pexels-photo-262047.jpeg?auto=compress&cs=tinysrgb&w=600",
    tags: ["Art", "Fine Dining", "Unique"],
  },
  // USA
  {
    id: 13, country: "usa", type: "restaurant",
    name: "Le Bernardin", cuisine: "Fine Dining",
    rating: 4.9, priceRange: "$$$", distance: "1.1 km", waitTime: "~50 min",
    desc: "Eric Ripert's legendary NYC seafood temple with three Michelin stars.",
    img: "https://images.pexels.com/photos/1148086/pexels-photo-1148086.jpeg?auto=compress&cs=tinysrgb&w=600",
    tags: ["Seafood", "Michelin", "Luxury"],
  },
  {
    id: 14, country: "usa", type: "cafe",
    name: "Intelligentsia Coffee", cuisine: "Specialty Coffee",
    rating: 4.6, priceRange: "$", distance: "0.3 km", waitTime: "~5 min",
    desc: "Direct-trade coffee pioneer with exceptional pour-overs and cold brew.",
    img: "https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=600",
    tags: ["Coffee", "Direct Trade", "Hip"],
  },
  // France
  {
    id: 15, country: "france", type: "cafe",
    name: "Café de Flore", cuisine: "Parisian Café",
    rating: 4.5, priceRange: "$$", distance: "0.5 km", waitTime: "~10 min",
    desc: "Legendary Saint-Germain-des-Prés café — haunt of Sartre and Simone de Beauvoir.",
    img: "https://images.pexels.com/photos/1813466/pexels-photo-1813466.jpeg?auto=compress&cs=tinysrgb&w=600",
    tags: ["Historic", "Croissants", "Parisian"],
  },
  {
    id: 16, country: "france", type: "restaurant",
    name: "L'Ambroisie", cuisine: "Classic French",
    rating: 4.9, priceRange: "$$$", distance: "1.4 km", waitTime: "~60 min",
    desc: "Three Michelin-star restaurant on Place des Vosges serving timeless French cuisine.",
    img: "https://images.pexels.com/photos/262047/pexels-photo-262047.jpeg?auto=compress&cs=tinysrgb&w=600",
    tags: ["Michelin", "Classic", "Romantic"],
  },
];

// Country-specific delivery apps database
const DELIVERY_APPS_DB = {
  japan: [
    { name: "UberEats", emoji: "🟫", color: "#06C167", tagline: "Fast delivery across Tokyo", url: "https://www.ubereats.com/jp" },
    { name: "Demae-can", emoji: "🍜", color: "#E52E71", tagline: "Japan's largest food delivery", url: "https://demae-can.com/" },
    { name: "Wolt", emoji: "💙", color: "#009DE0", tagline: "Premium restaurant delivery", url: "https://wolt.com/ja/jpn" },
    { name: "menu", emoji: "🟡", color: "#F5B800", tagline: "Local & chain restaurants", url: "https://menu.inc/" },
  ],
  india: [
    { name: "Zomato", emoji: "🔴", color: "#E23744", tagline: "#1 food delivery in India", url: "https://www.zomato.com/" },
    { name: "Swiggy", emoji: "🟠", color: "#FC8019", tagline: "Lightning-fast delivery", url: "https://www.swiggy.com/" },
    { name: "Blinkit", emoji: "🟡", color: "#F8D012", tagline: "10-minute grocery & food", url: "https://blinkit.com/" },
    { name: "EatSure", emoji: "🟢", color: "#30C85E", tagline: "Curated restaurant brands", url: "https://www.eatsure.com/" },
  ],
  uk: [
    { name: "Deliveroo", emoji: "🩵", color: "#00CCBC", tagline: "Premium London delivery", url: "https://deliveroo.co.uk/" },
    { name: "UberEats", emoji: "🟫", color: "#06C167", tagline: "Delivery across the UK", url: "https://www.ubereats.com/gb" },
    { name: "Just Eat", emoji: "🧡", color: "#FF8000", tagline: "Takeaway favourite since 2001", url: "https://www.just-eat.co.uk/" },
    { name: "Gophr", emoji: "🟣", color: "#7C3AED", tagline: "Same-day premium courier", url: "https://gophr.com/" },
  ],
  usa: [
    { name: "DoorDash", emoji: "🔴", color: "#FF3008", tagline: "America's #1 food delivery", url: "https://www.doordash.com/" },
    { name: "UberEats", emoji: "🟫", color: "#06C167", tagline: "Fast delivery everywhere", url: "https://www.ubereats.com/" },
    { name: "GrubHub", emoji: "🟠", color: "#F63440", tagline: "Local restaurants delivered", url: "https://www.grubhub.com/" },
    { name: "Instacart", emoji: "🟢", color: "#43B02A", tagline: "Grocery & restaurant delivery", url: "https://www.instacart.com/" },
  ],
  france: [
    { name: "Deliveroo", emoji: "🩵", color: "#00CCBC", tagline: "Top restaurants in Paris", url: "https://deliveroo.fr/" },
    { name: "UberEats", emoji: "🟫", color: "#06C167", tagline: "Fast delivery across France", url: "https://www.ubereats.com/fr" },
    { name: "Just Eat", emoji: "🧡", color: "#FF8000", tagline: "Previously Resto-in, now Just Eat", url: "https://www.just-eat.fr/" },
    { name: "Frichti", emoji: "🟢", color: "#3ECF8E", tagline: "Fresh Parisian home cooking", url: "https://www.frichti.co/" },
  ],
  default: [
    { name: "UberEats", emoji: "🟫", color: "#06C167", tagline: "Global food delivery leader", url: "https://www.ubereats.com/" },
    { name: "DoorDash", emoji: "🔴", color: "#FF3008", tagline: "Fast & reliable delivery", url: "https://www.doordash.com/" },
    { name: "Bolt Food", emoji: "🟢", color: "#34D399", tagline: "Affordable delivery in 45 cities", url: "https://food.bolt.eu/" },
    { name: "Glovo", emoji: "🟡", color: "#FFC244", tagline: "Order anything delivered", url: "https://glovoapp.com/" },
  ],
};

const FOOD_TRAIL_DB = {
  japan: [
    { time: "Morning", place: "Tsukiji Outer Market", desc: "Fresh sashimi breakfast & tamagoyaki. The city's best wake-up call." },
    { time: "Afternoon", place: "Afuri Ramen", desc: "Yuzu shio ramen to refuel your afternoon adventures." },
    { time: "Evening", place: "Omoide Yokocho", desc: "Yakitori sticks and cold Sapporo in a cinematic alley." },
    { time: "Night", place: "Ichiran Ramen", desc: "Solo tonkotsu ramen in a private booth — the perfect night cap." },
  ],
  india: [
    { time: "Morning", place: "Saravana Bhavan", desc: "South Indian dosa & filter coffee to start the day right." },
    { time: "Afternoon", place: "Paranthe Wali Gali", desc: "Delhi's legendary lane of stuffed parathas with achaar." },
    { time: "Evening", place: "Karim's Old Delhi", desc: "Mughal-era mutton korma and tandoori naan near Jama Masjid." },
    { time: "Night", place: "Street Chaat", desc: "Golgappa and dahi bhalla from the bustling night markets." },
  ],
  default: [
    { time: "Morning", place: "Local Bakery", desc: "Fresh pastries and artisan coffee to start your day." },
    { time: "Afternoon", place: "Market Stall Tour", desc: "Sample local street food and regional specialities." },
    { time: "Evening", place: "Rooftop Restaurant", desc: "Sundowner cocktails and the city's signature dish." },
    { time: "Night", place: "Night Market", desc: "Late-night bites and vibrant local food culture." },
  ],
};

const FILTERS = ["All", "Restaurant", "Cafe", "Fine Dining", "Street Food", "Specialty Coffee"];

// ── Helpers ───────────────────────────────────────────────────────────────────

const detectCountry = (dest) => {
  const d = dest.toLowerCase();
  if (d.includes("japan") || d.includes("tokyo") || d.includes("osaka") || d.includes("kyoto")) return "japan";
  if (d.includes("india") || d.includes("delhi") || d.includes("mumbai") || d.includes("bangalore")) return "india";
  if (d.includes("uk") || d.includes("london") || d.includes("england") || d.includes("britain")) return "uk";
  if (d.includes("usa") || d.includes("new york") || d.includes("los angeles") || d.includes("america")) return "usa";
  if (d.includes("france") || d.includes("paris")) return "france";
  return "default";
};

const getLatestTripDestination = () => {
  try {
    const data = localStorage.getItem("trips");
    if (data) {
      const trips = JSON.parse(data);
      if (trips.length > 0) {
        const sorted = trips.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        if (sorted[0].destination) return sorted[0].destination;
      }
    }
  } catch (e) { /* silent */ }
  return "Tokyo, Japan";
};

// ── Component ─────────────────────────────────────────────────────────────────

const Food = () => {
  const navigate = useNavigate();
  const [destination, setDestination] = useState(getLatestTripDestination());
  const [inputVal, setInputVal] = useState(destination);
  const [activeFilter, setActiveFilter] = useState("All");
  const [saved, setSaved] = useState([]);
  const [showTrail, setShowTrail] = useState(false);

  const country = useMemo(() => detectCountry(destination), [destination]);
  const deliveryApps = useMemo(() => DELIVERY_APPS_DB[country] || DELIVERY_APPS_DB.default, [country]);
  const foodTrail = useMemo(() => FOOD_TRAIL_DB[country] || FOOD_TRAIL_DB.default, [country]);

  const places = useMemo(() => {
    const countryKey = country === "default" ? null : country;
    let list = countryKey ? PLACES.filter(p => p.country === countryKey) : PLACES.slice(0, 6);
    if (activeFilter === "All") return list;
    if (activeFilter === "Restaurant") return list.filter(p => p.type === "restaurant");
    if (activeFilter === "Cafe") return list.filter(p => p.type === "cafe");
    return list.filter(p => p.cuisine === activeFilter || p.tags.includes(activeFilter));
  }, [country, activeFilter]);

  const handleSearch = () => {
    setDestination(inputVal);
    setShowTrail(false);
  };

  const toggleSave = (id) =>
    setSaved(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const countryEmoji = { japan: "🇯🇵", india: "🇮🇳", uk: "🇬🇧", usa: "🇺🇸", france: "🇫🇷", default: "🌍" };

  return (
    <main className="food-page">
      {/* ── Hero ── */}
      <motion.section
        className="food-hero"
        initial={{ opacity: 0, y: -24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <p className="eyebrow">🍽️ Culinary Explorer</p>
        <h1>Taste the World</h1>
        <p className="sub">
          Discover nearby restaurants & cafés linked to your destination. Save favourites, plan food trails and order with top local apps.
        </p>
        <div className="food-search-bar">
          <input
            type="text"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSearch()}
            placeholder="Enter city or country…"
          />
          <button onClick={handleSearch}>🔍 Explore</button>
        </div>
      </motion.section>

      {/* ── Stats Pills ── */}
      <motion.div
        className="food-stats"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="food-stat-pill"><span className="icon">{countryEmoji[country]}</span>{destination}</div>
        <div className="food-stat-pill"><span className="icon">🏪</span>{places.filter(p => p.type === "restaurant").length} Restaurants nearby</div>
        <div className="food-stat-pill"><span className="icon">☕</span>{places.filter(p => p.type === "cafe").length} Cafés nearby</div>
        <div className="food-stat-pill"><span className="icon">🛵</span>{deliveryApps.length} Delivery apps active</div>
      </motion.div>

      {/* ── Filters ── */}
      <motion.div
        className="food-filters"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {FILTERS.map(f => (
          <button
            key={f}
            className={`food-filter-btn${activeFilter === f ? " active" : ""}`}
            onClick={() => setActiveFilter(f)}
          >
            {f}
          </button>
        ))}
      </motion.div>

      {/* ── Nearby Places Section ── */}
      <div className="food-section-title">
        <span>🗺️</span>
        <span>Nearby <span className="accent">Restaurants & Cafés</span></span>
      </div>

      <div className="food-grid">
        <AnimatePresence mode="popLayout">
          {places.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ gridColumn: "1/-1", textAlign: "center", color: "#6b7280", padding: "40px 0" }}
            >
              <p style={{ fontSize: "2rem" }}>🍽️</p>
              <p>No places found for this filter. Try "All".</p>
            </motion.div>
          ) : places.map((place, idx) => (
            <motion.article
              key={place.id}
              layout
              className="food-card"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: idx * 0.07, duration: 0.35 }}
            >
              <div className="food-card-img">
                <img src={place.img} alt={place.name} loading="lazy" />
                <div className="food-card-badge">⭐ {place.rating}</div>
                <div className={`food-card-type-badge ${place.type === "cafe" ? "type-cafe" : "type-restaurant"}`}>
                  {place.type === "cafe" ? "☕ Café" : "🍽️ Restaurant"}
                </div>
              </div>
              <div className="food-card-body">
                <div className="cuisine-tag">{place.cuisine}</div>
                <h3>{place.name}</h3>
                <p>{place.desc}</p>
                <div className="food-card-meta">
                  <span>📍 {place.distance}</span>
                  <span>⏱ {place.waitTime}</span>
                  <span>💰 {place.priceRange}</span>
                </div>
                <div className="food-card-actions">
                  <button
                    className="food-action-btn primary"
                    onClick={() => navigate("/maps")}
                  >
                    🗺️ View on Map
                  </button>
                  <button
                    className={`food-action-btn secondary${saved.includes(place.id) ? " saved" : ""}`}
                    onClick={() => toggleSave(place.id)}
                  >
                    {saved.includes(place.id) ? "✅ Saved" : "🔖 Save"}
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>

      {/* ── AI Food Trail ── */}
      <div className="food-section-title" style={{ marginBottom: 16 }}>
        <span>🪄</span>
        <span>AI <span className="accent">1-Day Food Trail</span></span>
        <button
          onClick={() => setShowTrail(p => !p)}
          style={{
            marginLeft: "auto", padding: "8px 20px", borderRadius: 20,
            border: "1px solid rgba(255,138,0,0.4)", background: showTrail ? "rgba(255,138,0,0.15)" : "transparent",
            color: "#ff8a00", fontWeight: 700, cursor: "pointer", fontSize: "0.88rem", transition: "all 0.2s"
          }}
        >
          {showTrail ? "Hide Trail" : "Generate Trail"}
        </button>
      </div>

      <AnimatePresence>
        {showTrail && (
          <motion.div
            className="food-trail-section"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            style={{ marginBottom: 48 }}
          >
            <div className="food-trail-header">
              <div>
                <h2 style={{ margin: "0 0 4px", fontSize: "1.3rem" }}>
                  A curated culinary day in {destination}
                </h2>
                <p style={{ color: "#6b7280", margin: 0, fontSize: "0.88rem" }}>
                  From morning coffee to a late-night bite — we've got your tastebuds covered.
                </p>
              </div>
              <button
                className="food-action-btn primary"
                style={{ width: "auto", padding: "9px 20px" }}
                onClick={() => navigate("/planner")}
              >
                Add to Planner →
              </button>
            </div>
            <div className="food-trail-cards">
              {foodTrail.map((item, i) => (
                <motion.div
                  key={item.time}
                  className="trail-card"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <div className="meal-time">{item.time}</div>
                  <h4>{item.place}</h4>
                  <p>{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Delivery Apps Section ── */}
      <motion.section
        className="delivery-section"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="delivery-section-header">
          <h2>
            {countryEmoji[country]} Top Food Delivery Apps in{" "}
            <span style={{ background: "linear-gradient(135deg,#ff8a00,#e52e71)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              {destination}
            </span>
          </h2>
          <p>Order from the best local platforms — right at your fingertips, wherever you are.</p>
        </div>

        <div className="delivery-apps-grid">
          {deliveryApps.map((app, idx) => (
            <motion.a
              key={app.name}
              href={app.url}
              target="_blank"
              rel="noreferrer"
              className="delivery-app-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08 }}
              whileHover={{ scale: 1.03 }}
            >
              <div
                className="delivery-app-icon"
                style={{ background: `${app.color}22`, border: `2px solid ${app.color}55` }}
              >
                {app.emoji}
              </div>
              <h4>{app.name}</h4>
              <p>{app.tagline}</p>
              <span className="open-btn">Open App ↗</span>
            </motion.a>
          ))}
        </div>
      </motion.section>
    </main>
  );
};

export default Food;
