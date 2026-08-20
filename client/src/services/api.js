import axios from "axios";

export const baseURL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const API = axios.create({
  baseURL,
  withCredentials: true,
});

export const logout = () => API.post("/api/logout");
export const getSession = () => API.get("/api/me");

// ===============================
// AUTH
// ===============================
export const login = (data) =>
  API.post("/api/login", data);

export const register = (data) =>
  API.post("/api/register", data);

// ===============================
// TRIP GENERATION
// ===============================
export const generateTrip = (data) =>
  API.post("/api/generate-free", data);

// ===============================
// SEARCH
// ===============================
export const searchPlace = (query) =>
  API.get(`/api/places/search?q=${encodeURIComponent(query)}`);

// ===============================
// COUNTRIES
// ===============================
export const fetchCountries = (name) =>
  API.get(`/api/countries?name=${encodeURIComponent(name)}`);

// ===============================
// EXCHANGE RATES
// ===============================
export const fetchExchangeRates = (base = "USD") =>
  API.get(`/api/exchange?base=${encodeURIComponent(base)}`);

// ===============================
// WEATHER
// ===============================
export const fetchWeather = (city) =>
  API.get(`/api/weather?city=${encodeURIComponent(city)}`);

// ===============================
// FEATURES
// ===============================
export const fetchFeatures = () =>
  API.get("/api/features");

// ===============================
// AI CHAT
// ===============================
export const sendChatMessage = (data) =>
  API.post("/api/chat", data);

// ===============================
// TRAVEL OPTIONS
// ===============================
export const fetchTravelOptions = (type, destination) =>
  API.get(
    `/api/travel-options/${encodeURIComponent(
      type
    )}?destination=${encodeURIComponent(destination)}`
  );

// ===============================
// INSIGHTS
// ===============================
export const fetchInsights = (destination) =>
  API.get(`/api/insights/${encodeURIComponent(destination)}`);

// ===============================
// TRANSLATION
// ===============================
export const translatePhrase = (data) =>
  API.post("/api/translate", data);

// ===============================
// COMMUNITY
// ===============================
export const fetchCommunity = () => API.get("/api/community");
export const forgotPassword = (data) => API.post("/api/forgot-password", data);
export const resetPassword = (data) => API.post("/api/reset-password", data);

// ===============================
// OFFLINE MODE
// ===============================
export const fetchOfflineMode = (destination) =>
  API.get(`/api/offline-mode/${encodeURIComponent(destination)}`);

// ===============================
// BUDGET PREDICTION
// ===============================
export const predictBudget = (data) =>
  API.post("/api/budget-prediction", data);

// ===============================
// VAULT
// ===============================
export const fetchVaultProfiles = () =>
  API.get("/api/vault/profiles");

export const createVaultProfile = (data) =>
  API.post("/api/vault/profiles", data);

export const fetchVaultDocs = () =>
  API.get("/api/vault/docs");

export const uploadVaultDoc = (formData) =>
  API.post("/api/vault/docs", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });

export const deleteVaultDoc = (id) =>
  API.delete(`/api/vault/docs/${id}`);

export default API;