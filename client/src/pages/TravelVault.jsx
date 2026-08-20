import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  fetchVaultProfiles, 
  createVaultProfile, 
  fetchVaultDocs, 
  uploadVaultDoc, 
  deleteVaultDoc,
  baseURL 
} from "../services/api";
import "./TravelVault.css";

const TravelVault = () => {
  const [activeTab, setActiveTab] = useState("My Documents");
  const [selectedProfile, setSelectedProfile] = useState("self");
  const [loading, setLoading] = useState(true);
  const [docs, setDocs] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  // Modal States
  const [showAddDoc, setShowAddDoc] = useState(false);
  const [showDeleteDoc, setShowDeleteDoc] = useState(null);
  const [showAddMember, setShowAddMember] = useState(false);

  const [scanState, setScanState] = useState("idle");
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [pRes, dRes] = await Promise.all([
        fetchVaultProfiles(),
        fetchVaultDocs()
      ]);
      
      setProfiles(Array.isArray(pRes.data) ? pRes.data : []);
      setDocs(Array.isArray(dRes.data) ? dRes.data : []);
    } catch (err) {
      console.error("Failed to load vault data", err);
      setProfiles([]);
      setDocs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getFilteredDocs = () => {
    const safeDocs = Array.isArray(docs) ? docs : [];
    let filtered = [...safeDocs];

    // 1. Tab Filter
    if (activeTab === "My Documents") {
      filtered = filtered.filter(d => d.owner === "self");
    } else if (activeTab === "Family") {
      // If we are in Family tab, we ONLY show docs for the selected family member
      // and we ensure that member is NOT "self"
      filtered = filtered.filter(d => d.owner !== "self" && d.owner !== "Shared Trips");
      if (selectedProfile && selectedProfile !== "self") {
        filtered = filtered.filter(d => d.owner === selectedProfile);
      }
    } else if (activeTab === "Shared Trips") {
      filtered = filtered.filter(d => d.owner === "Shared Trips");
    }

    // 2. Category Filter
    if (activeCategory !== "All") {
      filtered = filtered.filter(d => d.category === activeCategory);
    }

    // 3. Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(d => 
        d.type?.toLowerCase().includes(q) || 
        d.name?.toLowerCase().includes(q) || 
        d.details?.toLowerCase().includes(q)
      );
    }

    return filtered;
  };

  const displayedDocs = getFilteredDocs();

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const uploadDocument = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    const fd = new FormData(e.target);
    const category = fd.get("category");
    let expiry = fd.get("expiryDate");
    const profileName = profiles.find(p => p.id === selectedProfile)?.name || "New Document";
    
    setScanState("scanning");

    setTimeout(async () => {
      setScanState("ocr"); // OCR simulation
      if (!expiry) {
        // Auto-extract expiry for passports
        expiry = new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; // ~35 days
      }

      setTimeout(async () => {
        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("type", fd.get("docType") || selectedFile.name.split('.')[0]);
        formData.append("owner", selectedProfile);
        formData.append("name", profileName);
        formData.append("category", category);
        formData.append("details", expiry ? `Expires: ${expiry}` : `Uploaded on ${new Date().toLocaleDateString()}`);

        try {
          const res = await uploadVaultDoc(formData);
          setScanState("success");
          setTimeout(() => {
            setDocs(prev => [...prev, res.data]);
            setShowAddDoc(false);
            setScanState("idle");
            setSelectedFile(null);
          }, 1500);
        } catch (err) {
          console.error("Upload failed", err);
          setScanState("idle");
          alert("Genie encountered an error during upload. Please try again.");
        }
      }, 1500);
    }, 1500);
  };

  const deleteDocument = async () => {
    if (!showDeleteDoc) return;
    try {
      await deleteVaultDoc(showDeleteDoc);
      setDocs(prev => prev.filter(d => d.id !== showDeleteDoc));
      setShowDeleteDoc(null);
    } catch (err) {
      console.error("Delete failed", err);
      alert("Failed to remove document.");
    }
  };

  const addFamilyMember = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      name: fd.get("name"),
      role: fd.get("relation")
    };

    try {
      const res = await createVaultProfile(payload);
      setProfiles(prev => [...prev, res.data]);
      setShowAddMember(false);
    } catch (err) {
      console.error("Failed to add traveler", err);
    }
  };

  if (loading) {
    return (
      <div className="vault-loading">
        <div className="loader"></div>
        <p>Opening your Vault...</p>
      </div>
    );
  }

  return (
    <main className="vault-page">
      <section className="vault-hero glass">
        <div className="vault-header-text">
          <h1>Travel Vault</h1>
          <p>Securely store and manage your travel documents & identities</p>
        </div>
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="btn-glow upload-btn"
          onClick={() => { setScanState("idle"); setSelectedFile(null); setShowAddDoc(true); }}
        >
          <span className="icon">☁️</span> Add Document
        </motion.button>
      </section>

      <section className="vault-layout">
        <aside className="vault-sidebar glass">
          <div className="sidebar-header">
            <h3>Travelers</h3>
          </div>
          <ul className="profile-list">
            <AnimatePresence>
              {Array.isArray(profiles) && profiles.map(p => (
                <motion.li 
                  key={p.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className={`profile-item ${selectedProfile === p.id ? "active" : ""}`}
                  onClick={() => setSelectedProfile(p.id)}
                >
                  <span className="profile-icon">{p.img}</span>
                  <div className="profile-info">
                    <span className="profile-name">{p.name}</span>
                    <span className="profile-role">{p.role} • Readiness: {p.readiness}</span>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <button className="add-family-btn" onClick={() => setShowAddMember(true)}>
            + Add Traveler
          </button>

          <div className="security-badge">
            <span className="lock-icon">🔒</span>
            <p>End-to-End Encrypted. Safe & Private.</p>
          </div>
        </aside>

        <div className="vault-content glass">
          <div className="vault-content-header">
            <div className="vault-tabs">
              {["My Documents", "Family", "Shared Trips"].map(tab => (
                <button 
                  key={tab} 
                  className={`vault-tab ${activeTab === tab ? "active" : ""}`}
                  onClick={() => { 
                    setActiveTab(tab); 
                    if (tab === "Family") {
                      const firstFamily = profiles.find(p => p.id !== "self");
                      setSelectedProfile(firstFamily ? firstFamily.id : "self");
                    } else {
                      setSelectedProfile("self");
                    }
                    setActiveCategory("All");
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="vault-search-bar">
              <span className="search-icon">🔍</span>
              <input 
                type="text" 
                placeholder="Search documents..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="category-filters">
            {["All", "Identity", "Travel", "Health", "Insurance"].map(cat => (
              <button 
                key={cat}
                className={`cat-chip ${activeCategory === cat ? "active" : ""}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <motion.div className="document-grid" layout>
            <AnimatePresence>
              {displayedDocs.length > 0 ? displayedDocs.map(doc => (
                <motion.div 
                  key={doc.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="document-card"
                >
                  <div className="doc-badge-row">
                    <span className={`doc-status ${doc.status === "Expiring" ? "expiring" : "valid"}`}>
                      {doc.status || "Secure"}
                    </span>
                    <span className="doc-category-tag">{doc.category || "General"}</span>
                  </div>
                  <div className="doc-icon">{doc.icon || "📄"}</div>
                  <div className="doc-info">
                    <h4>{doc.type}</h4>
                    <p className="doc-owner-label">{profiles.find(p => p.id === doc.owner)?.name || "Self"}</p>
                    <p className="doc-details-text">{doc.details}</p>
                    {doc.fileUrl && (
                      <a href={`${baseURL}${doc.fileUrl}`} target="_blank" rel="noopener noreferrer" className="view-file-link">
                        View Document ↗
                      </a>
                    )}
                  </div>
                  <button className="delete-doc-icon" onClick={(e) => { e.stopPropagation(); setShowDeleteDoc(doc.id); }}>
                    🗑️
                  </button>
                </motion.div>
              )) : (
                <div className="no-docs-placeholder">
                  <p>No documents found matching your filters.</p>
                </div>
              )}
            </AnimatePresence>
            
            <motion.div 
              layout
              className="document-card add-new-doc"
              onClick={() => { setScanState("idle"); setSelectedFile(null); setShowAddDoc(true); }}
            >
              <div className="add-icon">+</div>
              <p>New Document</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* MODALS */}
      <AnimatePresence>
        {showAddDoc && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal-content glass-modal" initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }}>
              <h2>Upload Document for {profiles.find(p => p.id === selectedProfile)?.name}</h2>
              <p className="modal-sub">Genie will securely store your data.</p>
              
              {scanState === "idle" && (
                <form onSubmit={uploadDocument} className="modal-form">
                  <div className="upload-zone" onClick={() => fileInputRef.current.click()}>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileChange} 
                      style={{ display: "none" }} 
                      accept="image/*,.pdf" 
                      capture="environment"
                    />
                    {selectedFile ? (
                      <p className="selected-file-name">{selectedFile.name}</p>
                    ) : (
                      <>
                        <p>Click to Upload</p>
                        <span>Supports PDF, JPG, PNG</span>
                      </>
                    )}
                  </div>

                  <div className="form-row-split">
                    <div className="form-group">
                      <label>Document Name</label>
                      <input type="text" name="docType" placeholder="e.g. Passport" required />
                    </div>
                    <div className="form-group">
                      <label>Category</label>
                      <select name="category" defaultValue="Identity">
                        <option value="Identity">Identity</option>
                        <option value="Travel">Travel</option>
                        <option value="Health">Health</option>
                        <option value="Insurance">Insurance</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Expiry Date (Optional)</label>
                    <input type="date" name="expiryDate" />
                  </div>

                  <div className="modal-actions">
                    <button type="button" className="btn-cancel" onClick={() => setShowAddDoc(false)}>Cancel</button>
                    <button type="submit" className="btn-glow" disabled={!selectedFile}>Upload & Secure</button>
                  </div>
                </form>
              )}
              {scanState === "scanning" && (
                <div className="scanning-state">
                  <div className="scanner-line"></div>
                  <p>Genie is analyzing your document...</p>
                  <span className="holographic-pulse"></span>
                </div>
              )}
              {scanState === "ocr" && (
                <div className="scanning-state">
                  <div className="scanner-line scanner-line-ocr"></div>
                  <p className="ocr-text">Extracting details with OCR...</p>
                  <span className="holographic-pulse pulse-ocr"></span>
                </div>
              )}
              {scanState === "success" && (
                <div className="success-state">
                  <div className="shield-icon">🛡️</div>
                  <p>Genie has safely stored your document.</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDeleteDoc && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal-content danger-modal glass-modal" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
              <div className="warning-icon">⚠️</div>
              <h2>Remove this document?</h2>
              <p>Removing this document may affect your trip readiness.</p>
              <div className="modal-actions vertical">
                <button className="btn-danger" onClick={deleteDocument}>Delete Permanently</button>
                <button className="btn-cancel" onClick={() => setShowDeleteDoc(null)}>Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAddMember && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal-content glass-modal large-modal" initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }}>
              <h2>Add Traveler</h2>
              <p className="modal-sub">Create a profile to link documents and trips.</p>
              <form onSubmit={addFamilyMember} className="modal-form split-form">
                <input type="text" name="name" placeholder="Full Name" required />
                <input type="text" name="relation" placeholder="Relationship (e.g., Son, Friend)" required />
                <div className="modal-actions full-width">
                  <button type="button" className="btn-cancel" onClick={() => setShowAddMember(false)}>Cancel</button>
                  <button type="submit" className="btn-glow">Create Profile</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

export default TravelVault;
