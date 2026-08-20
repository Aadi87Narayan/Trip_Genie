import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import "./Music.css";

const Music = () => {
  const [destination, setDestination] = useState("Tokyo");
  const [mood, setMood] = useState("Chill");
  const [customQuery, setCustomQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [playingId, setPlayingId] = useState(null);
  const [journeyMode, setJourneyMode] = useState(false);
  const [lastSearchTitle, setLastSearchTitle] = useState("");
  const [savedTracks, setSavedTracks] = useState([]);
  
  const audioRef = useRef(new Audio());

  useEffect(() => {
    const saved = localStorage.getItem("tripgenie-music");
    if (saved) setSavedTracks(JSON.parse(saved));
  }, []);

  const searchMusic = async (e, type = "auto") => {
    if (e) e.preventDefault();
    
    let query = "";
    if (type === "auto") {
      if (!destination) return;
      query = `${destination} ${mood}`;
      setLastSearchTitle(`${mood} Sounds of ${destination}`);
      setCustomQuery("");
    } else {
      if (!customQuery) return;
      query = customQuery;
      setLastSearchTitle(`Search Results: ${customQuery}`);
    }

    setLoading(true);
    setJourneyMode(false);
    try {
      const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=12`);
      const data = await response.json();
      setResults(data.results || []);
    } catch (err) {
      console.error("Music search failed", err);
    } finally {
      setLoading(false);
    }
  };

  const togglePlay = (url, id) => {
    if (playingId === id) {
      audioRef.current.pause();
      setPlayingId(null);
    } else {
      audioRef.current.src = url;
      audioRef.current.play();
      setPlayingId(id);
    }
  };

  const toggleJourneyMode = () => {
    setJourneyMode(!journeyMode);
    if (!journeyMode) {
      audioRef.current.pause();
      setPlayingId(null);
      alert(`Journey Mode Activated: Playing ambient ${mood} sounds for ${destination}.`);
    } else {
      audioRef.current.pause();
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    audio.addEventListener("ended", () => setPlayingId(null));
    return () => {
      audio.removeEventListener("ended", () => setPlayingId(null));
      audio.pause();
    };
  }, []);

  const toggleSave = (track) => {
    let updated;
    if (savedTracks.some(t => t.trackId === track.trackId)) {
      updated = savedTracks.filter(t => t.trackId !== track.trackId);
    } else {
      updated = [...savedTracks, track];
    }
    setSavedTracks(updated);
    localStorage.setItem("tripgenie-music", JSON.stringify(updated));
  };

  const handleDownload = (url, name) => {
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${name}.m4a`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderTrack = (track, index, isLibrary = false) => {
    const isPlaying = playingId === track.trackId;
    const isSaved = savedTracks.some(t => t.trackId === track.trackId);
    return (
      <motion.div 
        key={track.trackId} 
        className="music-card glass-premium" 
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: index * 0.05, type: 'spring', stiffness: 100 }}
        whileHover={{ y: -8, boxShadow: '0 15px 30px rgba(0, 212, 255, 0.2)' }} 
        style={{ borderRadius: '16px', overflow: 'hidden' }}
      >
        <img src={track.artworkUrl100?.replace('100x100', '300x300')} alt="album art" className="album-art" style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover' }} />
        <div className="music-info" style={{ padding: '16px' }}>
          <h4 style={{ margin: '0 0 4px', fontSize: '1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{track.trackName}</h4>
          <p style={{ margin: 0, fontSize: '0.85rem', color: '#a0aec0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{track.artistName}</p>
          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn-glow-premium small" style={{ width: '36px', height: '36px', padding: 0, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => togglePlay(track.previewUrl, track.trackId)}>
                {isPlaying ? '⏸️' : '▶️'}
              </button>
              {!isLibrary ? (
                <button className="btn-secondary small" style={{ width: '36px', height: '36px', padding: 0, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isSaved ? '#ff3131' : '#fff' }} onClick={() => toggleSave(track)} title={isSaved ? "Remove" : "Keep"}>
                  ❤️
                </button>
              ) : (
                <button className="btn-secondary small" style={{ padding: '0 12px', height: '36px', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ff3131', fontSize: '0.85rem', fontWeight: 'bold' }} onClick={() => toggleSave(track)} title="Remove from Vault">
                  Remove
                </button>
              )}
              <button className="btn-secondary small" style={{ width: '36px', height: '36px', padding: 0, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => handleDownload(track.previewUrl, track.trackName)} title="Download Preview">
                ⬇️
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <main className="music-page" style={{ padding: '100px 24px', maxWidth: '1200px', margin: '0 auto' }}>
      <section className="music-hero glass-premium" style={{ padding: '40px', borderRadius: '24px', marginBottom: '40px', textAlign: 'center' }}>
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <p className="eyebrow" style={{ color: '#00d4ff' }}>Destination Soundscape</p>
          <h1 style={{ fontSize: '3rem', marginBottom: '16px' }}>Your Travel Soundtrack</h1>
          <p className="subtitle" style={{ color: '#a0aec0', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto 24px' }}>Auto-generate playlists tailored to your destination, or search for your favorite tracks.</p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', textAlign: 'left', marginTop: '30px' }}>
          {/* Left: Auto Generator */}
          <div className="music-panel">
            <h3 style={{ marginBottom: '20px', color: '#00d4ff' }}>✨ Auto-Generate by Destination</h3>
            <form onSubmit={(e) => searchMusic(e, "auto")} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input 
                  type="text" 
                  placeholder="Where are you going?" 
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  style={{ flex: 1, padding: '12px 16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: '1rem' }}
                />
              </div>
              
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {["Chill", "Adventure", "Romantic", "Cultural", "Upbeat"].map(m => (
                  <button 
                    key={m} 
                    type="button"
                    onClick={() => setMood(m)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '20px',
                      border: mood === m ? '1px solid #00d4ff' : '1px solid rgba(255,255,255,0.2)',
                      background: mood === m ? 'rgba(0, 212, 255, 0.1)' : 'transparent',
                      color: '#fff',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      transition: '0.2s'
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <button type="submit" className="music-generate-btn" style={{ width: '100%' }}>Generate Soundscape</button>
            </form>
          </div>

          {/* Right: Custom Search */}
          <div className="music-panel" style={{ display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ marginBottom: '20px', color: '#00d4ff' }}>🔍 Search Custom Tracks</h3>
            <p style={{ color: '#a0aec0', fontSize: '0.9rem', marginBottom: '20px' }}>Looking for a specific song or artist for your trip? Search directly here.</p>
            <form onSubmit={(e) => searchMusic(e, "custom")} style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>
              <input 
                type="text" 
                placeholder="Search artists, songs, or travel vibes..." 
                value={customQuery}
                onChange={(e) => setCustomQuery(e.target.value)}
                style={{ padding: '12px 16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: '1rem' }}
              />
              <button type="submit" className="music-generate-btn" style={{ marginTop: 'auto' }}>🔍 Search Custom Tracks</button>
            </form>
          </div>
        </div>

        <div style={{ marginTop: '40px' }}>
          <button 
            onClick={toggleJourneyMode}
            className="btn-secondary" 
            style={{ 
              padding: '12px 24px', 
              borderRadius: '24px', 
              background: journeyMode ? 'var(--gradient-primary)' : 'rgba(255,255,255,0.05)',
              border: journeyMode ? 'none' : '1px solid rgba(255,255,255,0.2)'
            }}
          >
            {journeyMode ? '🎧 Journey Mode Active (Ambient Sounds)' : '🎧 Enter Journey Mode'}
          </button>
        </div>
      </section>

      <div className="music-layout">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}><span className="loader-genie">🧞</span></div>
        ) : results.length > 0 ? (
          <section className="music-results">
            <h3 style={{ marginBottom: '24px' }}>{lastSearchTitle}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '24px' }}>
              {results.map((t, idx) => renderTrack(t, idx))}
            </div>
          </section>
        ) : (
          <div className="empty-music-state" style={{ textAlign: 'center', color: '#a0aec0', padding: '60px 20px', background: 'rgba(255,255,255,0.02)', borderRadius: '24px' }}>
            <p>Tell the Genie your destination or search for a track to generate a masterpiece.</p>
          </div>
        )}

        {savedTracks.length > 0 && (
          <section className="music-library" style={{ marginTop: '60px' }}>
            <h3 style={{ marginBottom: '24px', color: '#00d4ff' }}>Your Saved Vault ❤️</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '24px' }}>
              {savedTracks.map((t, idx) => renderTrack(t, idx, true))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

export default Music;
