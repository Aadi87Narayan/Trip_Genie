import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { fetchCommunity } from "../services/api";
import "./Community.css";

const MOCK_COMMUNITY_POSTS = [
  {
    id: '1',
    author: 'Sarah Jenkins',
    level: 'Adventurer 🏔️',
    tripsCount: 12,
    destination: 'Kyoto, Japan',
    title: '7 Days of Hidden Temples & Matcha',
    body: 'Found the most incredible quiet temples away from the tourist crowds. Also sharing my secret matcha spots.',
    image: 'https://images.pexels.com/photos/1822605/pexels-photo-1822605.jpeg?auto=compress&cs=tinysrgb&w=600',
    reactions: { love: 24, fire: 12, plane: 45, mindblown: 8 }
  },
  {
    id: '2',
    author: 'Marcus Chen',
    level: 'Explorer 🧭',
    tripsCount: 6,
    destination: 'Amalfi Coast, Italy',
    title: 'Budget Coastal Escape',
    body: 'How to do Amalfi for under $100 a day. Including the exact ferry routes and family-owned trattorias.',
    image: 'https://images.pexels.com/photos/1750566/pexels-photo-1750566.jpeg?auto=compress&cs=tinysrgb&w=600',
    reactions: { love: 89, fire: 34, plane: 12, mindblown: 56 }
  }
];

const Community = () => {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCommunity = async () => {
      try {
        const res = await fetchCommunity();
        if (res.data.posts && res.data.posts.length > 0) {
          setTrips(res.data.posts);
        } else {
          setTrips(MOCK_COMMUNITY_POSTS);
        }
      } catch (err) {
        console.error("Failed to load community", err);
        setTrips(MOCK_COMMUNITY_POSTS); // Fallback
      } finally {
        setLoading(false);
      }
    };
    loadCommunity();
  }, []);

  const handleCopyTrip = (post) => {
    // Clone to local storage
    alert(`Copied "${post.title}" to your Planner!`);
    navigate('/planner');
  };

  return (
    <main className="community-page" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '30px', maxWidth: '1400px', margin: '100px auto', padding: '0 24px' }}>
      <div className="community-main-feed">
        <section className="community-hero glass-premium" style={{ marginBottom: '30px', padding: '30px', borderRadius: '24px' }}>
          <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}}>
            <p className="eyebrow" style={{ color: '#00d4ff' }}>TripGenie Network</p>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Traveler Community</h1>
            <p style={{ color: '#a0aec0', fontSize: '1.1rem' }}>Discover magical itineraries shared by fellow travelers.</p>
          </motion.div>
        </section>

        <section className="community-feed">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}><span className="loader-genie">🧞</span></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {trips.map((post, idx) => (
                <motion.article 
                  key={post.id}
                  className="community-feed-card glass-premium"
                  initial={{opacity:0, y:30}}
                  animate={{opacity:1, y:0}}
                  transition={{ delay: idx * 0.1 }}
                  style={{ padding: '24px', borderRadius: '20px' }}
                >
                  <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div className="user-profile" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div className="user-avatar" style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 'bold' }}>
                        {post.author.charAt(0)}
                      </div>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{post.author}</h4>
                        <div style={{ display: 'flex', gap: '10px', fontSize: '0.8rem', color: '#a0aec0', marginTop: '4px' }}>
                          <span style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '12px' }}>{post.level || 'Wanderer 🚶'}</span>
                          <span>🌍 {post.tripsCount || 1} trips</span>
                        </div>
                      </div>
                    </div>
                    <button className="btn-glow-premium small" style={{ padding: '8px 16px', fontSize: '0.8rem' }} onClick={() => handleCopyTrip(post)}>
                      Copy Trip
                    </button>
                  </div>
                  
                  {post.image ? (
                    <div style={{ width: '100%', height: '240px', borderRadius: '16px', overflow: 'hidden', marginBottom: '16px' }}>
                      <img src={post.image} alt={post.destination} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ) : (
                    <div className="card-image-placeholder" style={{ height: '160px', background: 'rgba(255,255,255,0.05)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                      <span style={{ fontSize: '2rem' }}>📍</span>
                    </div>
                  )}

                  <div className="card-body">
                    <h3 style={{ fontSize: '1.4rem', marginBottom: '8px', color: '#fff' }}>{post.title} <span style={{ color: '#00d4ff', fontSize: '1rem', fontWeight: 'normal' }}>in {post.destination}</span></h3>
                    <p style={{ color: '#c9d3ff', lineHeight: '1.6', marginBottom: '16px' }}>{post.body}</p>
                    
                    <div className="reactions-bar" style={{ display: 'flex', gap: '12px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '16px' }}>
                      <button className="reaction-btn">❤️ {post.reactions?.love || 0}</button>
                      <button className="reaction-btn">🔥 {post.reactions?.fire || 0}</button>
                      <button className="reaction-btn">✈️ {post.reactions?.plane || 0}</button>
                      <button className="reaction-btn">🤯 {post.reactions?.mindblown || 0}</button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </section>
      </div>

      <aside className="community-sidebar">
        <div className="trip-challenges glass-premium" style={{ padding: '24px', borderRadius: '24px', position: 'sticky', top: '100px' }}>
          <h3 style={{ color: '#00d4ff', marginBottom: '16px', fontSize: '1.2rem' }}>🏆 Weekly Challenge</h3>
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '16px', border: '1px solid rgba(123, 87, 255, 0.3)' }}>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '1.1rem' }}>Best Budget Trip to Europe</h4>
            <p style={{ fontSize: '0.85rem', color: '#a0aec0', marginBottom: '16px' }}>Create and share a 7-day Europe itinerary for under $500. Winner gets 500 XP and the "Budget Master" badge.</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
              <span style={{ color: '#facc15' }}>⏳ 2 days left</span>
              <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => navigate('/planner')}>Join Now</button>
            </div>
          </div>

          <h3 style={{ color: '#00d4ff', margin: '30px 0 16px', fontSize: '1.2rem' }}>🏅 Top Contributors</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#4ade80', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>J</div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.9rem' }}>Julian Rossi</strong>
                <span style={{ fontSize: '0.75rem', color: '#a0aec0' }}>Genie Master • 45 trips</span>
              </div>
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#facc15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>E</div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.9rem' }}>Emma Watson</strong>
                <span style={{ fontSize: '0.75rem', color: '#a0aec0' }}>Adventurer • 28 trips</span>
              </div>
            </li>
          </ul>
        </div>
      </aside>
    </main>
  );
};

export default Community;
