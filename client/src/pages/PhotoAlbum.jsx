import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

/* ─── helpers ─────────────────────────────────────── */
const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

/* ─── Photo Album Page ─────────────────────────────── */
const PhotoAlbum = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [albumPhotos, setAlbumPhotos] = useState([]); // { url, caption, tripDest, type }
  const [userPhotos, setUserPhotos] = useState([]);   // uploaded by user
  const [lightbox, setLightbox] = useState(null);      // currently opened photo
  const [view, setView] = useState("grid");            // "grid" | "mosaic" | "slideshow"
  const [slideshowIdx, setSlideshowIdx] = useState(0);
  const [addCaption, setAddCaption] = useState({ idx: null, text: "" });

  /* Load saved trips from localStorage */
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("trips") || "[]");
      setTrips(saved);
      if (saved.length > 0) setSelectedTrip(saved[saved.length - 1]);

      const savedUserPhotos = JSON.parse(localStorage.getItem("tripgenie-album") || "[]");
      setUserPhotos(savedUserPhotos);
    } catch (e) { console.error(e); }
  }, []);

  /* Extract place photos from selected trip */
  useEffect(() => {
    if (!selectedTrip) { setAlbumPhotos([]); return; }
    const photos = [];
    (selectedTrip.itinerary || []).forEach((day) => {
      (day.places || []).forEach((place) => {
        if (place.photo?.url) {
          photos.push({
            url: place.photo.url,
            thumb: place.photo.thumb || place.photo.url,
            caption: place.name,
            description: place.description || "",
            neighborhood: place.neighborhood || "",
            type: place.type || "attraction",
            day: day.day,
            dayTitle: day.title,
            tripDest: selectedTrip.destination,
            photographer: place.photo.photographer,
            coords: place.coords,
            source: "ai",
          });
        }
      });
    });
    setAlbumPhotos(photos);
  }, [selectedTrip]);

  /* Handle user photo upload */
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const newPhoto = {
          url: ev.target.result,
          thumb: ev.target.result,
          caption: file.name.replace(/\.[^/.]+$/, ""),
          type: "personal",
          tripDest: selectedTrip?.destination || "My Trip",
          source: "user",
          uploadedAt: new Date().toISOString(),
        };
        setUserPhotos((prev) => {
          const updated = [...prev, newPhoto];
          localStorage.setItem("tripgenie-album", JSON.stringify(updated));
          return updated;
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const deleteUserPhoto = (idx) => {
    setUserPhotos((prev) => {
      const updated = prev.filter((_, i) => i !== idx);
      localStorage.setItem("tripgenie-album", JSON.stringify(updated));
      return updated;
    });
  };

  const allPhotos = [...albumPhotos, ...userPhotos];

  /* Slideshow auto-advance */
  useEffect(() => {
    if (view !== "slideshow" || allPhotos.length === 0) return;
    const id = setInterval(() => setSlideshowIdx((p) => (p + 1) % allPhotos.length), 4000);
    return () => clearInterval(id);
  }, [view, allPhotos.length]);

  /* Save caption */
  const saveCaption = (photoIdx) => {
    if (photoIdx < albumPhotos.length) {
      setAlbumPhotos((prev) => prev.map((p, i) => i === photoIdx ? { ...p, caption: addCaption.text } : p));
    } else {
      const uIdx = photoIdx - albumPhotos.length;
      setUserPhotos((prev) => {
        const updated = prev.map((p, i) => i === uIdx ? { ...p, caption: addCaption.text } : p);
        localStorage.setItem("tripgenie-album", JSON.stringify(updated));
        return updated;
      });
    }
    setAddCaption({ idx: null, text: "" });
  };

  /* typeColors */
  const typeColor = { temple: "#00d4ff", market: "#facc15", museum: "#a78bfa", restaurant: "#4ade80", park: "#34d399", personal: "#f87171", attraction: "#00d4ff" };

  return (
    <main style={{ minHeight: "100vh", padding: "100px 24px 60px", maxWidth: "1400px", margin: "0 auto" }}>

      {/* ── Hero Header ── */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: "40px", textAlign: "center" }}>
        <p style={{ color: "#00d4ff", fontWeight: "bold", fontSize: "0.9rem", letterSpacing: "2px", textTransform: "uppercase" }}>
          Trip Memories
        </p>
        <h1 style={{ fontSize: "3rem", margin: "8px 0 12px", background: "linear-gradient(135deg, #fff 40%, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Your Photo Album 📸
        </h1>
        <p style={{ color: "#a0aec0", fontSize: "1.1rem", maxWidth: "500px", margin: "0 auto" }}>
          Every place you visited, beautifully captured. Upload your own photos to complete your travel story.
        </p>
      </motion.div>

      {/* ── Controls Row ── */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "32px", flexWrap: "wrap" }}>
        {/* Trip selector */}
        <div style={{ flex: 1, minWidth: "200px" }}>
          <select
            value={selectedTrip?.id || ""}
            onChange={(e) => setSelectedTrip(trips.find((t) => String(t.id) === e.target.value) || null)}
            style={{ width: "100%", padding: "10px 16px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: "0.95rem", cursor: "pointer" }}
          >
            <option value="">-- Select a Trip --</option>
            {trips.map((t) => (
              <option key={t.id} value={t.id}>
                {t.destination} ({t.days} days) — {formatDate(t.createdAt)}
              </option>
            ))}
          </select>
        </div>

        {/* View toggle */}
        {["grid", "mosaic", "slideshow"].map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            style={{
              padding: "10px 18px", borderRadius: "12px", border: view === v ? "none" : "1px solid rgba(255,255,255,0.2)",
              background: view === v ? "linear-gradient(135deg, #7B57FF, #00d4ff)" : "rgba(255,255,255,0.05)",
              color: "#fff", cursor: "pointer", fontWeight: view === v ? "bold" : "normal", fontSize: "0.9rem", textTransform: "capitalize"
            }}
          >
            {v === "grid" ? "⊞ Grid" : v === "mosaic" ? "🎨 Mosaic" : "▶ Slideshow"}
          </button>
        ))}

        {/* Upload button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          style={{ padding: "10px 20px", borderRadius: "12px", background: "linear-gradient(135deg, #4ade80, #22c55e)", border: "none", color: "#000", fontWeight: "bold", cursor: "pointer", fontSize: "0.9rem" }}
        >
          + Upload Photos
        </button>
        <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFileUpload} style={{ display: "none" }} />
      </div>

      {/* ── Stats Bar ── */}
      {selectedTrip && (
        <div style={{ display: "flex", gap: "20px", marginBottom: "32px", flexWrap: "wrap" }}>
          {[
            { label: "Trip Places", value: albumPhotos.length, icon: "📍" },
            { label: "My Photos", value: userPhotos.length, icon: "📷" },
            { label: "Total Memories", value: allPhotos.length, icon: "❤️" },
            { label: "Days Covered", value: selectedTrip?.days || 0, icon: "📅" },
          ].map((stat) => (
            <div key={stat.label} style={{ flex: 1, minWidth: "120px", background: "rgba(255,255,255,0.04)", borderRadius: "16px", padding: "16px", border: "1px solid rgba(255,255,255,0.08)", textAlign: "center" }}>
              <div style={{ fontSize: "1.5rem", marginBottom: "4px" }}>{stat.icon}</div>
              <div style={{ fontSize: "1.8rem", fontWeight: "bold", color: "#00d4ff" }}>{stat.value}</div>
              <div style={{ fontSize: "0.8rem", color: "#a0aec0" }}>{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* ── Empty State ── */}
      {allPhotos.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: "center", padding: "80px 20px", background: "rgba(255,255,255,0.02)", borderRadius: "24px", border: "2px dashed rgba(255,255,255,0.1)" }}>
          <div style={{ fontSize: "4rem", marginBottom: "16px" }}>🖼️</div>
          <h3 style={{ color: "#a0aec0", marginBottom: "12px" }}>No photos yet</h3>
          <p style={{ color: "#718096", marginBottom: "24px" }}>
            {trips.length === 0
              ? "Generate a trip in the Planner to automatically import location photos."
              : "Select a trip above, or upload your own travel photos."}
          </p>
          {trips.length === 0 && (
            <button onClick={() => navigate("/planner")} style={{ padding: "12px 28px", borderRadius: "12px", background: "linear-gradient(135deg, #7B57FF, #00d4ff)", border: "none", color: "#fff", fontWeight: "bold", cursor: "pointer", fontSize: "1rem" }}>
              ✨ Plan a Trip
            </button>
          )}
        </motion.div>
      )}

      {/* ── SLIDESHOW VIEW ── */}
      {view === "slideshow" && allPhotos.length > 0 && (
        <div style={{ position: "relative", borderRadius: "24px", overflow: "hidden", height: "70vh", background: "#000" }}>
          <AnimatePresence mode="wait">
            <motion.img
              key={slideshowIdx}
              src={allPhotos[slideshowIdx].url}
              alt={allPhotos[slideshowIdx].caption}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.8 }}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </AnimatePresence>
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent, rgba(0,0,0,0.9))", padding: "40px 32px 32px" }}>
            <h2 style={{ margin: "0 0 6px", color: "#fff", fontSize: "2rem" }}>{allPhotos[slideshowIdx].caption}</h2>
            {allPhotos[slideshowIdx].description && (
              <p style={{ color: "#c9d3ff", margin: "0 0 10px", fontSize: "1rem", maxWidth: "600px" }}>{allPhotos[slideshowIdx].description}</p>
            )}
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              {allPhotos[slideshowIdx].day && <span style={{ color: "#facc15", fontSize: "0.9rem" }}>Day {allPhotos[slideshowIdx].day}</span>}
              {allPhotos[slideshowIdx].neighborhood && <span style={{ color: "#a0aec0", fontSize: "0.85rem" }}>📍 {allPhotos[slideshowIdx].neighborhood}</span>}
              <span style={{ color: "#718096", fontSize: "0.8rem" }}>{slideshowIdx + 1} / {allPhotos.length}</span>
            </div>
          </div>
          {/* Nav arrows */}
          <button onClick={() => setSlideshowIdx((p) => (p - 1 + allPhotos.length) % allPhotos.length)}
            style={{ position: "absolute", top: "50%", left: "20px", transform: "translateY(-50%)", width: "48px", height: "48px", borderRadius: "50%", background: "rgba(0,0,0,0.6)", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", fontSize: "1.4rem", cursor: "pointer" }}>
            ‹
          </button>
          <button onClick={() => setSlideshowIdx((p) => (p + 1) % allPhotos.length)}
            style={{ position: "absolute", top: "50%", right: "20px", transform: "translateY(-50%)", width: "48px", height: "48px", borderRadius: "50%", background: "rgba(0,0,0,0.6)", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", fontSize: "1.4rem", cursor: "pointer" }}>
            ›
          </button>
          {/* Dot indicators */}
          <div style={{ position: "absolute", top: "20px", left: "50%", transform: "translateX(-50%)", display: "flex", gap: "6px" }}>
            {allPhotos.map((_, i) => (
              <button key={i} onClick={() => setSlideshowIdx(i)}
                style={{ width: i === slideshowIdx ? "24px" : "8px", height: "8px", borderRadius: "4px", background: i === slideshowIdx ? "#00d4ff" : "rgba(255,255,255,0.3)", border: "none", cursor: "pointer", transition: "all 0.3s" }} />
            ))}
          </div>
        </div>
      )}

      {/* ── GRID VIEW ── */}
      {view === "grid" && allPhotos.length > 0 && (
        <div>
          {/* AI place photos section */}
          {albumPhotos.length > 0 && (
            <div style={{ marginBottom: "40px" }}>
              <h3 style={{ marginBottom: "20px", color: "#00d4ff" }}>
                🗺️ Places from Your Trip to {selectedTrip?.destination}
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
                {albumPhotos.map((photo, idx) => (
                  <PhotoCard key={idx} photo={photo} idx={idx} onOpen={setLightbox}
                    onCaptionEdit={() => setAddCaption({ idx, text: photo.caption })}
                    typeColor={typeColor} />
                ))}
              </div>
            </div>
          )}

          {/* User uploaded photos */}
          {userPhotos.length > 0 && (
            <div>
              <h3 style={{ marginBottom: "20px", color: "#4ade80" }}>📷 Your Personal Travel Photos</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
                {userPhotos.map((photo, idx) => (
                  <PhotoCard key={idx} photo={photo} idx={albumPhotos.length + idx} onOpen={setLightbox}
                    onCaptionEdit={() => setAddCaption({ idx: albumPhotos.length + idx, text: photo.caption })}
                    onDelete={() => deleteUserPhoto(idx)} typeColor={typeColor} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── MOSAIC VIEW ── */}
      {view === "mosaic" && allPhotos.length > 0 && (
        <div style={{ columns: "3 300px", columnGap: "16px" }}>
          {allPhotos.map((photo, idx) => (
            <motion.div key={idx}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}
              style={{ marginBottom: "16px", breakInside: "avoid", borderRadius: "16px", overflow: "hidden", cursor: "pointer", position: "relative" }}
              onClick={() => setLightbox(photo)}
            >
              <img src={photo.url} alt={photo.caption} style={{ width: "100%", display: "block", borderRadius: "16px" }} loading="lazy" />
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent, rgba(0,0,0,0.8))", padding: "20px 12px 12px", borderRadius: "0 0 16px 16px" }}>
                <p style={{ margin: 0, color: "#fff", fontSize: "0.9rem", fontWeight: "bold" }}>{photo.caption}</p>
                {photo.day && <p style={{ margin: "2px 0 0", color: "#facc15", fontSize: "0.75rem" }}>Day {photo.day}</p>}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* ── Caption Editor ── */}
      <AnimatePresence>
        {addCaption.idx !== null && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}
            onClick={() => setAddCaption({ idx: null, text: "" })}
          >
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              style={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "20px", padding: "30px", width: "400px", maxWidth: "90%" }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 style={{ marginBottom: "16px", color: "#00d4ff" }}>Edit Caption</h3>
              <input
                value={addCaption.text}
                onChange={(e) => setAddCaption((p) => ({ ...p, text: e.target.value }))}
                placeholder="Add your caption..."
                style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: "1rem", marginBottom: "16px", boxSizing: "border-box" }}
              />
              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => saveCaption(addCaption.idx)}
                  style={{ flex: 1, padding: "10px", borderRadius: "10px", background: "linear-gradient(135deg,#7B57FF,#00d4ff)", border: "none", color: "#fff", fontWeight: "bold", cursor: "pointer" }}>
                  Save
                </button>
                <button onClick={() => setAddCaption({ idx: null, text: "" })}
                  style={{ flex: 1, padding: "10px", borderRadius: "10px", background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", cursor: "pointer" }}>
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── LIGHTBOX ── */}
      <AnimatePresence>
        {lightbox && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.95)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", padding: "20px" }}
            onClick={() => setLightbox(null)}
          >
            <motion.img
              src={lightbox.url} alt={lightbox.caption}
              initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.85, opacity: 0 }}
              style={{ maxWidth: "90vw", maxHeight: "70vh", objectFit: "contain", borderRadius: "16px", boxShadow: "0 0 80px rgba(123,87,255,0.4)" }}
              onClick={(e) => e.stopPropagation()}
            />
            <div style={{ textAlign: "center", marginTop: "20px", maxWidth: "600px" }}>
              <h3 style={{ color: "#fff", margin: "0 0 8px" }}>{lightbox.caption}</h3>
              {lightbox.description && <p style={{ color: "#a0aec0", fontSize: "0.95rem", margin: "0 0 8px", lineHeight: "1.6" }}>{lightbox.description}</p>}
              <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                {lightbox.day && <span style={{ color: "#facc15", fontSize: "0.85rem" }}>📅 Day {lightbox.day}: {lightbox.dayTitle}</span>}
                {lightbox.neighborhood && <span style={{ color: "#00d4ff", fontSize: "0.85rem" }}>📍 {lightbox.neighborhood}</span>}
                {lightbox.photographer && <span style={{ color: "#718096", fontSize: "0.8rem" }}>📷 {lightbox.photographer}</span>}
              </div>
              {lightbox.coords && (
                <a href={`/#/maps?destination=${encodeURIComponent(lightbox.caption + ', ' + lightbox.tripDest)}`}
                  style={{ display: "inline-block", marginTop: "12px", padding: "8px 16px", borderRadius: "8px", background: "rgba(0,212,255,0.15)", border: "1px solid rgba(0,212,255,0.3)", color: "#00d4ff", textDecoration: "none", fontSize: "0.85rem" }}>
                  🗺️ Find on Map
                </a>
              )}
            </div>
            <button onClick={() => setLightbox(null)}
              style={{ position: "fixed", top: "20px", right: "20px", background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", width: "40px", height: "40px", borderRadius: "50%", fontSize: "1.2rem", cursor: "pointer" }}>
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

/* ── Reusable Photo Card ── */
const PhotoCard = ({ photo, idx, onOpen, onCaptionEdit, onDelete, typeColor }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}
    style={{ borderRadius: "16px", overflow: "hidden", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", cursor: "pointer" }}
  >
    <div style={{ position: "relative", height: "200px", overflow: "hidden" }} onClick={() => onOpen(photo)}>
      <img src={photo.url} alt={photo.caption} style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.4s" }}
        onMouseEnter={(e) => (e.target.style.transform = "scale(1.08)")}
        onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
        loading="lazy"
      />
      {photo.type && (
        <span style={{ position: "absolute", top: "10px", left: "10px", background: "rgba(0,0,0,0.7)", color: typeColor[photo.type] || "#00d4ff", padding: "3px 10px", borderRadius: "10px", fontSize: "0.72rem", fontWeight: "bold", textTransform: "uppercase" }}>
          {photo.type}
        </span>
      )}
      {photo.day && (
        <span style={{ position: "absolute", top: "10px", right: "10px", background: "rgba(0,0,0,0.7)", color: "#facc15", padding: "3px 10px", borderRadius: "10px", fontSize: "0.72rem", fontWeight: "bold" }}>
          Day {photo.day}
        </span>
      )}
    </div>
    <div style={{ padding: "12px" }}>
      <p style={{ margin: "0 0 4px", fontWeight: "bold", fontSize: "0.95rem", color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {photo.caption}
      </p>
      {photo.neighborhood && <p style={{ margin: "0 0 8px", fontSize: "0.8rem", color: "#a0aec0" }}>📍 {photo.neighborhood}</p>}
      {photo.description && (
        <p style={{ margin: "0 0 10px", fontSize: "0.82rem", color: "#718096", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {photo.description}
        </p>
      )}
      <div style={{ display: "flex", gap: "8px" }}>
        <button onClick={onCaptionEdit}
          style={{ flex: 1, padding: "6px", borderRadius: "8px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#a0aec0", fontSize: "0.78rem", cursor: "pointer" }}>
          ✏️ Caption
        </button>
        {photo.coords && (
          <a href={`/#/maps?destination=${encodeURIComponent(photo.caption + ', ' + photo.tripDest)}`}
            style={{ flex: 1, padding: "6px", borderRadius: "8px", background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", color: "#00d4ff", fontSize: "0.78rem", textDecoration: "none", textAlign: "center" }}>
            🗺️ Map
          </a>
        )}
        {onDelete && (
          <button onClick={onDelete}
            style={{ padding: "6px 10px", borderRadius: "8px", background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)", color: "#f87171", fontSize: "0.78rem", cursor: "pointer" }}>
            🗑️
          </button>
        )}
      </div>
    </div>
  </motion.div>
);

export default PhotoAlbum;
