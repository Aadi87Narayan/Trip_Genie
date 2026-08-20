import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { fetchWeather } from "../services/api";

const weatherCodeLabels = {
  0: "Clear sky",
  1: "Mostly clear",
  2: "Partly cloudy",
  3: "Cloudy",
  45: "Fog",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  80: "Light showers",
  81: "Showers",
  82: "Heavy showers",
  95: "Thunderstorm",
};

const getWeatherLabel = (code) => weatherCodeLabels[code] || "Changing weather";

const formatDate = (date) =>
  new Intl.DateTimeFormat("en", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date(date));

const Weather = () => {
  const navigate = useNavigate();
  const locationState = useLocation();
  const [destination, setDestination] = useState(locationState.state?.destination || "Goa, India");
  const [submittedDestination, setSubmittedDestination] = useState(locationState.state?.destination || "Goa, India");
  const [location, setLocation] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();

    const loadWeather = async () => {
      if (!submittedDestination.trim()) return;

      setStatus("loading");
      setForecast(null);

      try {
        const response = await fetchWeather(submittedDestination.trim());
        setLocation(response.data.location);
        setForecast(response.data.forecast);
        setStatus("ready");
      } catch (error) {
        if (error.name !== "AbortError") {
          setStatus(error.response?.status === 404 ? "empty" : "error");
        }
      }
    };

    loadWeather();

    return () => controller.abort();
  }, [submittedDestination]);

  const dailyForecast = useMemo(() => {
    if (!forecast?.daily) return [];

    return forecast.daily.time.map((date, index) => ({
      date,
      code: forecast.daily.weather_code[index],
      max: Math.round(forecast.daily.temperature_2m_max[index]),
      min: Math.round(forecast.daily.temperature_2m_min[index]),
      rain: forecast.daily.precipitation_probability_max[index],
      wind: Math.round(forecast.daily.wind_speed_10m_max[index]),
    }));
  }, [forecast]);

  const current = forecast?.current;

  const submitSearch = (event) => {
    event.preventDefault();
    setSubmittedDestination(destination);
  };

  return (
    <main className="weather-page">
      <section className="weather-search glass">
        <p className="eyebrow">Travel weather</p>
        <h1>Check the forecast before your wish takes flight.</h1>
        <p>
          Search a destination to see current conditions and a 7-day forecast
          for packing, pacing, and route decisions.
        </p>

        <form onSubmit={submitSearch} className="weather-form">
          <input
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            placeholder="Search city or destination"
          />
          <button className="btn-glow" type="submit">
            Check Weather
          </button>
        </form>
      </section>

      <section className="weather-results glass">
        {status === "loading" && <p>Fetching forecast...</p>}
        {status === "empty" && <p>No matching destination found.</p>}
        {status === "error" && <p>Weather forecast is unavailable right now.</p>}

        {status === "ready" && current && (
          <>
            <div className="weather-current">
              <div>
                <p className="eyebrow">Now in</p>
                <h2>
                  {location.name}
                </h2>
                <p>{getWeatherLabel(current.weather_code)}</p>
              </div>

              <div className="temperature-pill">
                {Math.round(current.temperature_2m)}°C
              </div>

              <button 
                className="btn-glow-premium" 
                style={{ alignSelf: 'center', padding: '10px 20px', fontSize: '0.9rem' }}
                onClick={() => navigate('/planner', { state: { prefillDestination: location.name } })}
              >
                🧞 Plan Trip Here
              </button>
            </div>

            <div className="weather-metrics">
              <div>
                <span>Humidity</span>
                <strong>{current.relative_humidity_2m}%</strong>
              </div>
              <div>
                <span>Wind</span>
                <strong>{Math.round(current.wind_speed_10m)} km/h</strong>
              </div>
              <div>
                <span>Timezone</span>
                <strong>{forecast.timezone}</strong>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
              <div className="packing-intelligence glass-premium" style={{ padding: '20px', borderRadius: '16px' }}>
                <h3 className="genie-packing-title" style={{ fontSize: '1.2rem', marginBottom: '10px' }}>🧞 Genie's Packing Intelligence</h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {dailyForecast.some(d => d.rain > 50) && <li>☔ Pack a rain jacket — high chance of rain coming up.</li>}
                  {Math.round(current.temperature_2m) > 25 && <li>🕶️ Don't forget sunglasses and SPF 50!</li>}
                  {Math.round(current.temperature_2m) < 15 && <li>🧥 Pack layers, it's getting chilly in the evenings.</li>}
                  {dailyForecast.some(d => d.wind > 20) && <li>🌬️ Expect windy conditions, a windbreaker is recommended.</li>}
                  <li>👟 Bring comfortable walking shoes for city exploration.</li>
                </ul>
              </div>

              <div className="weather-alerts glass-premium" style={{ padding: '20px', borderRadius: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Trip Weather Alerts</h3>
                <p className="weather-alerts-sub" style={{ fontSize: '0.9rem', marginBottom: '16px' }}>Get push notifications if conditions change drastically before your trip.</p>
                <button className="btn-glow-premium small" style={{ alignSelf: 'flex-start' }} onClick={() => alert('Subscribed to push notifications!')}>🔔 Enable Alerts</button>
              </div>
            </div>

            <h3 style={{ marginTop: '40px', marginBottom: '20px' }}>Extended 14-Day Forecast</h3>
            <div className="forecast-grid">
              {dailyForecast.slice(0, 14).map((day) => (
                <article className="forecast-card" key={day.date}>
                  <p>{formatDate(day.date)}</p>
                  <h3>{getWeatherLabel(day.code)}</h3>
                  <strong>
                    {day.max}° / {day.min}°
                  </strong>
                  <span>{day.rain}% rain</span>
                  <span>{day.wind} km/h wind</span>
                </article>
              ))}
            </div>

            <div className="historical-chart glass-premium" style={{ marginTop: '40px', padding: '24px', borderRadius: '16px' }}>
              <h3 style={{ marginBottom: '16px' }}>Historical Monthly Averages (Best Time to Visit)</h3>
              <div style={{ height: '150px', display: 'flex', alignItems: 'flex-end', gap: '4px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>
                {/* Mock Chart */}
                {[20, 22, 26, 30, 34, 33, 29, 28, 29, 30, 26, 22].map((temp, i) => (
                  <div className={`temp-bar ${temp > 28 ? 'hot' : ''}`} key={i} style={{ flex: 1, height: `${(temp/40)*100}%`, borderRadius: '4px 4px 0 0', position: 'relative' }}>
                    <span style={{ position: 'absolute', top: '-20px', left: '50%', transform: 'translateX(-50%)', fontSize: '0.7rem' }}>{temp}°</span>
                  </div>
                ))}
              </div>
              <div className="chart-months" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', fontSize: '0.8rem' }}>
                <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  );
};

export default Weather;
