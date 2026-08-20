import React, { useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import "./Navbar.css";

const NAV_LINKS = [
  { to: "/", label: "🏠" },
  { to: "/planner", label: "Planner" },
  { to: "/trips", label: "My Trips" },
  { to: "/features", label: "🎟️" },
  { to: "/food", label: "🍽️" },
  { to: "/weather", label: "⛅" },
  { to: "/maps", label: "🗺️" },
  { to: "/music", label: "🎵" },
  { to: "/album", label: "📸" },
  { to: "/games", label: "🎮" },
  { to: "/vault", label: "🔐" },
  { to: "/exchange", label: "💱" },
];

const Navbar = ({ user, onLogout, theme, toggleTheme }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [xp, setXp] = useState(0);
  const [unreadNotifications] = useState(3);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close drawer on route change
  useEffect(() => { setDrawerOpen(false); setShowNotifications(false); }, [location.pathname]);

  useEffect(() => {
    if (user) {
      const savedXp = parseInt(localStorage.getItem('tripgenie-xp') || '450', 10);
      setXp(savedXp);
    }
  }, [user]);

  const getLevel = (xpPoints) => {
    if (xpPoints >= 1000) return "Genie Master 🧞‍♂️";
    if (xpPoints >= 500) return "Adventurer 🏔️";
    if (xpPoints >= 200) return "Explorer 🧭";
    return "Wanderer 🚶";
  };

  return (
    <>
      <motion.nav
        className={`navbar-container ${scrolled ? "scrolled" : ""}`}
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 20, delay: 0.1 }}
      >
        <div className="glass-nav">
          {/* Logo */}
          <div className="nav-brand" onClick={() => navigate("/")}>
            <span className="brand-icon">✨</span>
            <span className="brand-text">TripGenie</span>
          </div>

          {/* Desktop Links */}
          <div className="nav-links">
            {NAV_LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
              >
                {label}
              </NavLink>
            ))}
          </div>

          {/* Actions */}
          <div className="nav-actions" style={{ position: 'relative' }}>
            {user ? (
              <>
                <div style={{ position: 'relative' }}>
                  <button className="icon-btn hide-on-tablet" title="Notifications" onClick={() => setShowNotifications(!showNotifications)} style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer', position: 'relative' }}>
                    🔔
                    {unreadNotifications > 0 && (
                      <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: '#ff5f5f', color: '#fff', fontSize: '0.6rem', padding: '2px 6px', borderRadius: '50%', fontWeight: 'bold' }}>
                        {unreadNotifications}
                      </span>
                    )}
                  </button>

                  <AnimatePresence>
                    {showNotifications && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="notifications-dropdown glass-premium"
                        style={{ position: 'absolute', top: '40px', right: '0', width: '320px', padding: '16px', zIndex: 2000, border: '1px solid rgba(255,255,255,0.1)' }}
                      >
                        <h4 style={{ margin: '0 0 10px 0', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '8px' }}>Notifications</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          <div style={{ fontSize: '0.85rem', padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                            <strong style={{ color: '#00d4ff', display: 'block' }}>Upcoming Trip</strong>
                            Your trip to Tokyo is in 7 days — here's your checklist!
                          </div>
                          <div style={{ fontSize: '0.85rem', padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                            <strong style={{ color: '#f87171', display: 'block' }}>Travel Vault Alert</strong>
                            Passport expires in 30 days — check Travel Vault.
                          </div>
                          <div style={{ fontSize: '0.85rem', padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                            <strong style={{ color: '#4ade80', display: 'block' }}>Weekend Getaway</strong>
                            Weekend coming up — need a quick getaway plan?
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div className="user-level-badge" style={{ background: 'rgba(123, 87, 255, 0.2)', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', border: '1px solid rgba(123, 87, 255, 0.4)', color: '#e8edff' }}>
                    {getLevel(xp)} ({xp} XP)
                  </div>
                  <div className="user-avatar" title={`Logged in as ${user.name}`}>
                    {user.name?.charAt(0)?.toUpperCase() || "T"}
                  </div>
                </div>
                <div style={{ position: 'relative' }}>
                  <button className="icon-btn" title="Settings" onClick={() => setShowSettings(!showSettings)} style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer', position: 'relative' }}>
                    ⚙️
                  </button>
                  <AnimatePresence>
                    {showSettings && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="settings-dropdown glass-premium"
                        style={{ position: 'absolute', top: '40px', right: '0', width: '250px', padding: '16px', zIndex: 2000, border: '1px solid rgba(255,255,255,0.1)' }}
                      >
                        <h4 className="settings-title" style={{ margin: '0 0 10px 0', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '8px' }}>Settings</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          <div style={{ fontSize: '0.85rem', padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                            <strong style={{ color: '#00d4ff', display: 'block' }}>Profile</strong>
                            <span className="profile-email" style={{ color: '#e0e0e0' }}>{user.email}</span>
                          </div>
                          
                          <button className="settings-action-btn" onClick={() => { toggleTheme(); setShowSettings(false); }}>
                            {theme === 'dark' ? '☀️ Switch to Light Mode' : '🌙 Switch to Dark Mode'}
                          </button>

                          <button className="settings-action-btn" onClick={() => { alert('Update functionality coming soon!'); setShowSettings(false); }}>
                            Update Password / Email
                          </button>
                          <button className="settings-action-btn logout-btn" onClick={() => { onLogout(); setShowSettings(false); }}>
                            Logout
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div style={{ position: 'relative' }}>
                <button className="icon-btn" title="Settings" onClick={() => setShowSettings(!showSettings)} style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer', position: 'relative' }}>
                  ⚙️
                </button>
                <AnimatePresence>
                  {showSettings && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="settings-dropdown glass-premium"
                      style={{ position: 'absolute', top: '40px', right: '0', width: '200px', padding: '16px', zIndex: 2000, border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                      <h4 className="settings-title" style={{ margin: '0 0 10px 0', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '8px' }}>Settings</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <button className="settings-action-btn" onClick={() => { toggleTheme(); setShowSettings(false); }}>
                          {theme === 'dark' ? '☀️ Switch to Light Mode' : '🌙 Switch to Dark Mode'}
                        </button>
                        <button className="settings-action-btn" onClick={() => { navigate("/login"); setShowSettings(false); }}>
                          Login / Sign Up
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
            
            <button 
              className={`plan-trip-nav-btn hide-on-tablet ${theme === 'dark' ? 'nav-plan-dk' : 'nav-plan-lt'}`} 
              onClick={() => navigate("/planner")}
            >
              Plan Trip
            </button>

            {/* Hamburger — mobile only */}
            <button
              className={`hamburger-btn ${drawerOpen ? "open" : ""}`}
              onClick={() => setDrawerOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              <span className="hamburger-line" />
              <span className="hamburger-line" />
              <span className="hamburger-line" />
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              className="drawer-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              className="mobile-drawer"
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
            >
              <button className="drawer-close-btn" onClick={() => setDrawerOpen(false)}>✕</button>
              
              {user && (
                <div className="drawer-user-info">
                  <div className="user-avatar big">{user.name?.charAt(0)?.toUpperCase() || "T"}</div>
                  <div className="user-details">
                    <p className="user-name">{user.name}</p>
                    <p className="user-email">{user.email}</p>
                  </div>
                </div>
              )}

              <div className="drawer-links">
                {NAV_LINKS.map(({ to, label }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === "/"}
                    className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
                  >
                    {label}
                  </NavLink>
                ))}
              </div>

              <div className="drawer-footer">
                {!user ? (
                   <button className="btn-glow full-width" onClick={() => { navigate("/login"); setDrawerOpen(false); }}>
                   🔑 Login
                 </button>
                ) : (
                  <>
                    <button className="btn-glow full-width" onClick={() => { navigate("/planner"); setDrawerOpen(false); }}>
                      🗺️ Start Planning
                    </button>
                    <button className="btn-secondary full-width mt-3" onClick={() => { onLogout(); setDrawerOpen(false); }}>
                      🚪 Logout
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
