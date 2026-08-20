import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";
import helmet from "helmet";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";
import { GoogleGenerativeAI } from "@google/generative-ai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
app.use(helmet());
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

// Setup paths
const uploadsDir = path.join(__dirname, "uploads");
const dataDir = path.join(__dirname, "data");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

app.use("/uploads", express.static(uploadsDir));
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`)
});
const upload = multer({ storage });

// Simple DB
const dbPath = path.join(dataDir, "db.json");
let db = { users: [], vaultProfiles: [{ id: "self", name: "You", role: "Primary Traveler", img: "👨", readiness: "100%" }], vaultDocs: [], communityPosts: [] };
if (fs.existsSync(dbPath)) {
  try { db = JSON.parse(fs.readFileSync(dbPath, "utf-8")); } catch (err) {}
}
const saveDb = () => fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), "utf-8");

// Simple Cookie parser & Auth
app.use((req, res, next) => {
  req.cookies = {};
  if (req.headers.cookie) {
    req.headers.cookie.split(';').forEach(cookie => {
      const parts = cookie.split('=');
      req.cookies[parts.shift().trim()] = decodeURI(parts.join('='));
    });
  }
  next();
});
const requireAuth = (req, res, next) => {
  const token = req.cookies.token || (req.headers.authorization || "").replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: "Auth required" });
  try {
    req.user = jwt.verify(token, "tripgenie-secret");
    next();
  } catch (err) { res.status(401).json({ error: "Invalid token" }); }
};

// Auth routes
app.post("/api/register", (req, res) => {
  const { name, email, password } = req.body;
  if (db.users.find(u => u.email === email)) return res.status(400).json({ error: "User exists" });
  db.users.push({ name, email, password }); // Simple auth for demo
  saveDb();
  const token = jwt.sign({ email, name }, "tripgenie-secret");
  res.cookie("token", token, { httpOnly: true }).json({ success: true, user: { name, email } });
});
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ error: "Invalid credentials" });
  const token = jwt.sign({ email: user.email, name: user.name }, "tripgenie-secret");
  res.cookie("token", token, { httpOnly: true }).json({ success: true, user: { name: user.name, email: user.email } });
});
app.post("/api/logout", (req, res) => res.clearCookie("token").json({ success: true }));
app.get("/api/me", requireAuth, (req, res) => res.json({ user: req.user }));

// Photos & Geocode
async function fetchPlacePhoto(query, dest) {
  const q = encodeURIComponent(query + " " + dest);
  // Try Unsplash first
  if (process.env.UNSPLASH_API_KEY) {
    try {
      const res = await axios.get(`https://api.unsplash.com/search/photos?query=${q}&per_page=1`, { headers: { Authorization: `Client-ID ${process.env.UNSPLASH_API_KEY}` }, timeout: 5000 });
      if (res.data?.results?.[0]?.urls?.regular) {
        return res.data.results[0].urls.regular;
      }
    } catch {}
  }
  // Try Pexels as fallback
  if (process.env.PEXELS_API_KEY) {
    try {
      const res = await axios.get(`https://api.pexels.com/v1/search?query=${q}&per_page=1`, { headers: { Authorization: process.env.PEXELS_API_KEY }, timeout: 5000 });
      if (res.data?.photos?.[0]?.src?.large) {
        return res.data.photos[0].src.large;
      }
    } catch {}
  }
  return null;
}

async function geocodePlace(place, dest) {
  const q = encodeURIComponent(place + " " + dest);
  // Try Geoapify Map API
  if (process.env.GEOAPIFY_API_KEY) {
    try {
      const res = await axios.get(`https://api.geoapify.com/v1/geocode/search?text=${q}&apiKey=${process.env.GEOAPIFY_API_KEY}&limit=1`, { timeout: 5000 });
      if (res.data?.features?.[0]?.geometry?.coordinates) {
        // Geoapify returns [lon, lat]
        const [lon, lat] = res.data.features[0].geometry.coordinates;
        return [lat, lon];
      }
    } catch {}
  }
  // Try OpenStreetMap (Nominatim) as fallback
  try {
    const res = await axios.get(`https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`, { headers: { "User-Agent": "TripGenie" }, timeout: 5000 });
    if (res.data && res.data.length > 0) return [parseFloat(res.data[0].lat), parseFloat(res.data[0].lon)];
  } catch {}
  return null;
}

// AI GENERATION - Gemini APIs
const generateItineraryAI = async (prompt) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Missing GEMINI_API_KEY");
  }
  
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const models = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-flash-latest", "gemini-1.5-pro", "gemini-pro"];

  for (const modelId of models) {
    try {
      console.log(`🔄 Trying Gemini SDK (${modelId})...`);
      const model = genAI.getGenerativeModel({
        model: modelId,
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.7
        }
      });
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        console.log(`✅ Generated via Gemini SDK (${modelId})!`);
        return JSON.parse(jsonMatch[0]);
      }
    } catch (err) {
      console.warn(`⚠️ Gemini ${modelId} failed:`, err.message);
      continue;
    }
  }
  
  throw new Error("All Gemini models failed to generate valid JSON.");
};

// Generator Route
const itineraryCache = new Map();
app.post("/api/generate-free", async (req, res) => {
  try {
    const { destination, days = 3, budget = "Mid-range", pace = "Medium", features = [] } = req.body;
    const cleanLocation = destination.split(",")[0].trim();
    const cacheKey = `${cleanLocation}-${days}-${budget}-${pace}-${features.join()}`;
    if (itineraryCache.has(cacheKey)) return res.json({ itinerary: itineraryCache.get(cacheKey), isReal: true, video: null, weather: null, destCoords: null });

    const prompt = `You are a luxury travel concierge. Create a REAL, DETAILED travel itinerary for "${cleanLocation}". Pace: ${pace}. Budget: ${budget}. Total Days: ${days}. Ensure there are at least 3-4 real-world places to visit per day. Return ONLY valid raw JSON with exactly this structure: {"title":"trip title","destination":"${cleanLocation}","country":"country name","route":"logistics","highlights":["Place1"],"nearby_places":["City1"],"neighborhoods":["Area1"],"days":[{"day":1,"title":"Day title","theme":"theme","places":[{"name":"Real Place Name","type":"landmark/museum","neighborhood":"District","description":"2 sentences.","tips":"tip","photo_query":"place name city country"}],"route_between":"transit","meal_suggestion":"restaurant","estimated_cost":"$XX"}]}. The days array MUST have exactly ${days} items.`;

    let plan = await generateItineraryAI(prompt);
    let isReal = true;

    // Optimize and parallelize data enrichment (photos + geocoding)
    const placesToProcess = plan.days.flatMap(d => d.places || []);
    
    // Process in batches of 10 to avoid blasting the APIs but keep it very fast
    const BATCH_SIZE = 10;
    for (let i = 0; i < placesToProcess.length; i += BATCH_SIZE) {
      const batch = placesToProcess.slice(i, i + BATCH_SIZE);
      
      await Promise.all(batch.map(async place => {
        // Run photo fetch and geocoding in parallel for each place
        const [url, coords] = await Promise.all([
          fetchPlacePhoto(place.photo_query || place.name, cleanLocation),
          geocodePlace(place.name, cleanLocation)
        ]);

        if (url) {
          place.photo = { url };
        }
        if (coords) {
          place.coords = { lat: coords[0], lon: coords[1] };
        }
      }));
    }
    
    // Cache the fully populated plan
    itineraryCache.set(cacheKey, plan);
    
    const destCoordsArray = await geocodePlace(cleanLocation, "") || null;
    const destCoords = destCoordsArray ? { lat: destCoordsArray[0], lon: destCoordsArray[1] } : null;

    res.json({ itinerary: plan, isReal, video: null, weather: null, destCoords, dos: ["Stay safe"], donts: ["Don't litter"], hiddenGems: plan.highlights || [], budgetPrediction: { predictedTotal: 5000 * days, currency: "USD" }});
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Generation failed" });
  }
});

// Chat AI
app.post("/api/chat", async (req, res) => {
  const { message, destination } = req.body;
  const prompt = `You are a travel concierge. User traveling to ${destination}. They asked: "${message}". Reply concisely in 1-2 sentences.`;
  let reply = "Tell me more!";
  try {
    if (process.env.GEMINI_API_KEY) {
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      const models = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash", "gemini-pro"];
      for (const modelId of models) {
        try {
          const model = genAI.getGenerativeModel({ model: modelId });
          const result = await model.generateContent(prompt);
          reply = result.response.text();
          break; // Stop if successful
        } catch (err) { continue; }
      }
    }
  } catch (e) { console.error("Chat fail", e.message); }
  res.json({ reply, suggestions: ["Weather?", "Hidden gems?"] });
});

// Mock routes
app.get("/api/weather", (req, res) => res.json({ location: { name: req.query.city }, forecast: { current: { temperature_2m: 25 } } }));
app.get("/api/places/search", (req, res) => res.json({ name: req.query.q, latitude: 0, longitude: 0 }));
app.get("/api/countries", (req, res) => res.json([{ name: { common: req.query.name } }]));
app.get("/api/exchange", (req, res) => res.json({ rates: { USD: 1, INR: 83 } }));
app.get("/api/features", (req, res) => res.json({ features: [], catalog: [] }));
app.get("/api/travel-options/:type", (req, res) => res.json({ options: [] }));
app.get("/api/insights/:destination", (req, res) => res.json({ dos: [], donts: [], hiddenGems: [], images: [] }));
app.post("/api/translate", (req, res) => res.json({ translated: "Hello", language: "Local" }));
app.get("/api/community", (req, res) => res.json({ posts: [] }));
app.get("/api/offline-mode/:destination", (req, res) => res.json({ cache: { dos: [], donts: [] } }));
app.post("/api/budget-prediction", (req, res) => res.json({ predictedTotal: 10000, currency: "INR" }));

// Vault
app.get("/api/vault/profiles", requireAuth, (req, res) => res.json(db.vaultProfiles));
app.post("/api/vault/profiles", requireAuth, (req, res) => res.json({}));
app.get("/api/vault/docs", requireAuth, (req, res) => res.json(db.vaultDocs));
app.post("/api/vault/docs", requireAuth, upload.single("file"), (req, res) => res.json({}));
app.delete("/api/vault/docs/:id", requireAuth, (req, res) => res.json({ success: true }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🧞 TripGenie server running on port ${PORT}`));
