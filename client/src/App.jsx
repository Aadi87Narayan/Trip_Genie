import React, { useState, useEffect } from "react";
import { HashRouter, Navigate, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "./components/Navbar";
import TravelChat from "./components/TravelChat";
import { getSession, logout as apiLogout } from "./services/api";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Planner from "./pages/Planner";
import Maps from "./pages/Maps";
import Weather from "./pages/Weather";
import Features from "./pages/Features";
import MyTrips from "./pages/MyTrips";
import TravelVault from "./pages/TravelVault";
import CurrencyExchange from "./pages/CurrencyExchange";
import Community from "./pages/Community";
import Music from "./pages/Music";
import Food from "./pages/Food";
import PhotoAlbum from "./pages/PhotoAlbum";
import Games from "./pages/Games";

import "./styles/styles.css";
import "./styles/light-mode.css";
import "./styles/dark-mode.css";

const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 15, scale: 0.98 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: -15, scale: 0.98 }}
    transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
  >
    {children}
  </motion.div>
);

const AnimatedRoutes = ({ session, handleLogin, theme }) => {
  const location = useLocation();
  const requireAuth = (page) => (session ? <PageTransition>{page}</PageTransition> : <Navigate to="/login" replace />);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/login"
          element={session ? <Navigate to="/" replace /> : <PageTransition><Login onLogin={handleLogin} /></PageTransition>}
        />
        <Route path="/" element={requireAuth(<Home user={session?.user} theme={theme} />)} />
        <Route path="/planner" element={requireAuth(<Planner />)} />
        <Route path="/features" element={requireAuth(<Features />)} />
        <Route path="/maps" element={requireAuth(<Maps />)} />
        <Route path="/weather" element={requireAuth(<Weather />)} />
        <Route path="/trips" element={requireAuth(<MyTrips />)} />
        <Route path="/vault" element={requireAuth(<TravelVault />)} />
        <Route path="/exchange" element={requireAuth(<CurrencyExchange />)} />

        <Route path="/community" element={requireAuth(<Community />)} />
        <Route path="/music" element={requireAuth(<Music />)} />
        <Route path="/food" element={requireAuth(<Food />)} />
        <Route path="/album" element={requireAuth(<PhotoAlbum />)} />
        <Route path="/games" element={requireAuth(<Games />)} />
        
        <Route path="*" element={<Navigate to={session ? "/" : "/login"} replace />} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  const [session, setSession] = useState(null);
  const [loadingSession, setLoadingSession] = useState(true);
  
  const [theme, setTheme] = useState(() => localStorage.getItem("tripgenie-theme") || "dark");

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem("tripgenie-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === "dark" ? "light" : "dark");
  };

  useEffect(() => {
    getSession().then((res) => {
      setSession(res.data);
      setLoadingSession(false);
    }).catch(() => {
      setSession(null);
      setLoadingSession(false);
    });
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      document.body.style.setProperty('--mouse-x', `${e.clientX}px`);
      document.body.style.setProperty('--mouse-y', `${e.clientY}px`);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const handleLogin = (nextSession) => {
    setSession(nextSession);
  };

  const handleLogout = async () => {
    try {
      await apiLogout();
      setSession(null);
    } catch(err) {
      console.error(err);
    }
  };

  if (loadingSession) {
    return <div style={{height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-main, white)"}}>Loading...</div>;
  }

  return (
    <HashRouter>
      <header>
        <Navbar user={session?.user} onLogout={handleLogout} theme={theme} toggleTheme={toggleTheme} />
      </header>

      <div className="app-main-content">
        <AnimatedRoutes session={session} handleLogin={handleLogin} theme={theme} />
      </div>

      {session && <TravelChat />}
    </HashRouter>
  );
}

export default App;
