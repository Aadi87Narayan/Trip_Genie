import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from "framer-motion";
import genieImg from "../assets/genie.png";
import lightBg from "../assets/lightmode1background.png";
import darkBg from "../assets/darkmode1background.png";
import "./Home.css";

/* ── Speech lines ── */
const getSpeeches = (user) => {
  if (user && (user.name || user.displayName || user.email)) {
    const name = user.name || user.displayName || user.email.split("@")[0];
    return [
      `I've uncovered hidden gems just for you, ${name}!`,
      `I found dreamy destinations for your mood today.`,
      `Your next adventure is waiting, ${name}! ✨`,
      `Ready to craft your dream escape? Let's go! 🌟`,
    ];
  }
  return [
    "I found dreamy destinations for your mood today.",
    "I've uncovered hidden gems just for you!",
    "Your next adventure starts with a single wish! 🚀",
    "Genie 3.0 is here! Ready to explore? ✨",
  ];
};

const AVATAR_COLORS = ["#f97316", "#0ea5e9", "#6366f1", "#10b981"];
const AVATAR_LETTERS = ["A", "J", "M", "S"];

const PARTICLES = [
  { left:"5%",  delay:"0s",   dur:"7s",  w:"2px" },
  { left:"12%", delay:"1s",   dur:"8s",  w:"3px" },
  { left:"20%", delay:"2s",   dur:"9s",  w:"2px" },
  { left:"28%", delay:"0.5s", dur:"7.5s",w:"4px" },
  { left:"36%", delay:"1.5s", dur:"8.5s",w:"2px" },
  { left:"44%", delay:"2.5s", dur:"9s",  w:"3px" },
  { left:"52%", delay:"0.2s", dur:"7s",  w:"2px" },
  { left:"60%", delay:"1.2s", dur:"8s",  w:"4px" },
  { left:"68%", delay:"2.2s", dur:"9s",  w:"3px" },
  { left:"76%", delay:"0.7s", dur:"7.5s",w:"2px" },
  { left:"84%", delay:"1.7s", dur:"8.5s",w:"4px" },
  { left:"92%", delay:"2.7s", dur:"9s",  w:"2px" },
  { left:"8%",  delay:"3.5s", dur:"7s",  w:"3px" },
  { left:"16%", delay:"4.2s", dur:"8s",  w:"2px" },
  { left:"40%", delay:"5.0s", dur:"9s",  w:"4px" },
  { left:"56%", delay:"5.8s", dur:"7.5s",w:"2px" },
  { left:"72%", delay:"3.0s", dur:"8.5s",w:"3px" },
  { left:"88%", delay:"4.5s", dur:"9s",  w:"2px" },
];

const FEATURES = [
  { icon:"🗺️", title:"AI Trip Planner",   desc:"Smart itineraries in seconds",     path:"/planner" },
  { icon:"🌤️", title:"Live Weather",      desc:"Real-time forecasts for any city", path:"/weather" },
  { icon:"💱", title:"Currency Exchange", desc:"Instant rates for 170+ currencies", path:"/exchange" },
  { icon:"📸", title:"Travel Vault",      desc:"Save memories from every journey",  path:"/vault"   },
  { icon:"🎮", title:"Travel Games",      desc:"Fun offline games for the road",    path:"/games"   },
  { icon:"🤝", title:"Community Hub",     desc:"Share trips, get inspired",         path:"/community"},
];

export default function Home({ user, theme }) {
  const navigate = useNavigate();
  const { scrollY } = useScroll();
  const isDark = theme === "dark";

  /* Parallax */
  const rawY1 = useTransform(scrollY, [0, 600], [0, 90]);
  const rawY2 = useTransform(scrollY, [0, 600], [0, -60]);
  const y1 = useSpring(rawY1, { stiffness: 80, damping: 20 });
  const y2 = useSpring(rawY2, { stiffness: 80, damping: 20 });

  /* State */
  const [mouse, setMouse]         = useState({ x:0, y:0 });
  const [speechIdx, setSpeechIdx] = useState(0);
  const [typed, setTyped]         = useState("");
  const [count, setCount]         = useState(12862);
  const [showChev, setShowChev]   = useState(true);

  /* Override body background so our image shows cleanly */
  useEffect(() => {
    const prev = document.body.style.backgroundImage;
    document.body.style.backgroundImage = "none";
    document.body.style.backgroundColor = "transparent";
    return () => {
      document.body.style.backgroundImage = prev;
      document.body.style.backgroundColor = "";
    };
  }, []);

  /* Mouse */
  useEffect(() => {
    const h = (e) => setMouse({
      x: (e.clientX / window.innerWidth  - 0.5) * 18,
      y: (e.clientY / window.innerHeight - 0.5) * 18,
    });
    window.addEventListener("mousemove", h);
    return () => window.removeEventListener("mousemove", h);
  }, []);

  /* Typewriter */
  useEffect(() => {
    const full = getSpeeches(user)[speechIdx];
    setTyped("");
    let i = 0;
    const t = setInterval(() => { i++; setTyped(full.slice(0,i)); if(i>=full.length) clearInterval(t); }, 36);
    return () => clearInterval(t);
  }, [speechIdx, user]);

  /* Cycle speech */
  useEffect(() => {
    const sp = getSpeeches(user);
    const id = setInterval(() => setSpeechIdx(p => (p+1) % sp.length), 4200);
    return () => clearInterval(id);
  }, [user]);

  /* Counter */
  useEffect(() => {
    const id = setInterval(() => setCount(p => p + Math.floor(Math.random() * 3)), 4000);
    return () => clearInterval(id);
  }, []);

  /* Scroll chevron */
  useEffect(() => {
    const u = scrollY.onChange(v => setShowChev(v < 60));
    return () => u();
  }, [scrollY]);

  return (
    <div className={`hpg${isDark ? " hpg-dk" : " hpg-lt"}`}>

      {/* ── Full-viewport BG image ── */}
      <div className="hpg-bg" style={{ backgroundImage:`url(${isDark ? darkBg : lightBg})` }} />
      <div className={`hpg-veil${isDark ? " hpg-veil-dk" : " hpg-veil-lt"}`} />

      {/* ── Particles ── */}
      <div className="hpg-ptcl" aria-hidden>
        {PARTICLES.map((p, i) => (
          <div key={i} className="ptcl" style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.dur,
            width: p.w, height: p.w,
          }}/>
        ))}
      </div>

      {/* ════════════ HERO ════════════ */}
      <section className="hpg-hero">
        <div className="hpg-grid">

          {/* ── LEFT CARD ── */}
          <motion.div
            className={`lcard${isDark ? " lcard-dk" : " lcard-lt"}`}
            initial={{ opacity:0, x:-70 }}
            animate={{ opacity:1, x:0 }}
            transition={{ duration:0.85, ease:[0.22,1,0.36,1] }}
            style={{ y: y1 }}
          >
            {/* Stat pill */}
            <div className={`spill${isDark ? " spill-dk" : " spill-lt"}`}>
              <span className="spill-star">⭐</span>
              <div>
                <div className={`spill-n${isDark ? " spill-n-dk" : " spill-n-lt"}`}>
                  {count.toLocaleString()} journeys
                </div>
                <div className={`spill-s${isDark ? " spill-s-dk" : " spill-s-lt"}`}>
                  crafted this week
                </div>
              </div>
            </div>

            <p className={`lcard-kick${isDark ? " lcard-kick-dk" : " lcard-kick-lt"}`}>
              YOUR AI COMPANION
            </p>

            <h2 className={`lcard-h${isDark ? " lcard-h-dk" : " lcard-h-lt"}`}>
              Ready for your next magical {isDark ? "adventure" : "escape"}?
            </h2>

            <p className={`lcard-p${isDark ? " lcard-p-dk" : " lcard-p-lt"}`}>
              AI-powered journeys crafted with real-time insights, hidden gems,
              smart itineraries, and unforgettable experiences.
            </p>

            <button
              className={`lcard-btn${isDark ? " lcard-btn-dk" : " lcard-btn-lt"}`}
              onClick={() => navigate("/planner")}
            >
              ✨ Plan My Trip
            </button>

            {/* Avatars */}
            <div className="avrow">
              <div className="avstack">
                {AVATAR_LETTERS.map((l, i) => (
                  <div key={i} className="av" style={{
                    background: AVATAR_COLORS[i],
                    marginLeft: i ? "-10px" : 0,
                    zIndex: 5-i,
                  }}>{l}</div>
                ))}
              </div>
              <span className={`avlabel${isDark ? " avlabel-dk" : " avlabel-lt"}`}>
                +12k happy travelers
              </span>
            </div>
          </motion.div>

          {/* ── CENTER ── */}
          <motion.div
            className="hctr"
            initial={{ opacity:0, y:40 }}
            animate={{ opacity:1, y:0 }}
            transition={{ duration:0.9, delay:0.12, ease:[0.22,1,0.36,1] }}
          >
            <motion.p
              className={`htop${isDark ? " htop-dk" : " htop-lt"}`}
              initial={{ opacity:0, y:14 }}
              animate={{ opacity:1, y:0 }}
              transition={{ delay:0.25, duration:0.7 }}
            >
              Plan Smarter With
            </motion.p>

            <motion.h1
              className={`hbrand${isDark ? " hbrand-dk" : " hbrand-lt"}`}
              initial={{ opacity:0, scale:0.88, y:20 }}
              animate={{ opacity:1, scale:1, y:0 }}
              transition={{ delay:0.35, duration:0.85, ease:[0.22,1,0.36,1] }}
            >
              Travel Genie
            </motion.h1>

            <motion.div
              initial={{ opacity:0 }}
              animate={{ opacity:1 }}
              transition={{ delay:0.55 }}
            >
              <p className={`hsub${isDark ? " hsub-dk" : " hsub-lt"}`}>
                YOUR AI TRAVEL COMPANION
              </p>
              <div className={`hdiv${isDark ? " hdiv-dk" : " hdiv-lt"}`}>
                <div className={`hdiv-dot${isDark ? " hdiv-dot-dk" : ""}`} />
              </div>
            </motion.div>

            <motion.div
              className="hctas"
              initial={{ opacity:0, y:18 }}
              animate={{ opacity:1, y:0 }}
              transition={{ delay:0.68 }}
            >
              <motion.button
                className="hstart"
                onClick={() => navigate("/planner")}
                whileHover={{ scale:1.04, y:-2 }}
                whileTap={{ scale:0.97 }}
              >
                ✨ Start Planning
              </motion.button>

              <p
                className={`hmood${isDark ? " hmood-dk" : " hmood-lt"}`}
                onClick={() => navigate("/planner?surprise=true")}
              >
                Feeling adventurous? Let the Genie surprise you.
              </p>

              <AnimatePresence>
                {showChev && (
                  <motion.div
                    className={`hchev${isDark ? " hchev-dk" : " hchev-lt"}`}
                    initial={{ opacity:0 }}
                    animate={{ opacity:1, y:[0,8,0] }}
                    exit={{ opacity:0 }}
                    transition={{ repeat:Infinity, duration:1.8, ease:"easeInOut" }}
                  >
                    ˅
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>

          {/* ── RIGHT GENIE ── */}
          <div className="hgenie-wrap">
            {/* Speech bubble - FIXED LAYER */}
            <div className="gbub-fixed-layer">
              <AnimatePresence mode="wait">
                <motion.div
                  key={speechIdx}
                  className={`gbub${isDark ? " gbub-dk" : " gbub-lt"}`}
                  initial={{ opacity:0, y:15, scale:0.95 }}
                  animate={{ 
                    opacity:1, 
                    y:[0, -5, 0], 
                    scale:1 
                  }}
                  exit={{ opacity:0, scale:0.95 }}
                  transition={{ 
                    opacity: { duration: 0.3 },
                    y: { repeat: Infinity, duration: 4, ease: "easeInOut" }
                  }}
                >
                  <div className="gbub-row">
                    <div className="gbub-ico">🧞</div>
                    <p className={`gbub-txt${isDark ? " gbub-txt-dk" : " gbub-txt-lt"}`}>
                      {typed}<span className={`gcursor${isDark ? " gcursor-dk" : " gcursor-lt"}`}>|</span>
                    </p>
                  </div>
                  <div className="gbub-dots">
                    <span className={`gdot${isDark ? " gdot-dk" : " gdot-lt"}`} />
                    <span className={`gdot${isDark ? " gdot-dk" : " gdot-lt"}`} style={{ animationDelay:"0.2s" }} />
                    <span className={`gdot${isDark ? " gdot-dk" : " gdot-lt"}`} style={{ animationDelay:"0.4s" }} />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Genie Image - ANIMATED LAYER */}
            <motion.div
              className="hgenie-actor"
              initial={{ opacity:0, x:70 }}
              animate={{ opacity:1, x:0 }}
              transition={{ duration:0.85, delay:0.25, ease:[0.22,1,0.36,1] }}
              style={{
                y: y2,
                translateX: mouse.x * 0.5,
                translateY: mouse.y * 0.3,
              }}
            >
              <motion.img
                src={genieImg}
                alt="Travel Genie"
                className="gimg"
                animate={{ y:[0,-22,0] }}
                transition={{ repeat:Infinity, duration:4.5, ease:"easeInOut" }}
                onHoverStart={() => setSpeechIdx(p => (p+1) % getSpeeches(user).length)}
                style={{
                  filter: isDark
                    ? "drop-shadow(0 0 55px rgba(160,100,255,0.85)) drop-shadow(0 0 100px rgba(100,50,220,0.4))"
                    : "drop-shadow(0 0 45px rgba(14,165,233,0.6)) drop-shadow(0 0 80px rgba(99,102,241,0.35))",
                }}
              />
              <div className={`gring${isDark ? " gring-dk" : " gring-lt"}`} />
            </motion.div>
          </div>

        </div>
      </section>

      {/* ════════════ FOOTER FEATURES ════════════ */}
      <footer className={`hfooter${isDark ? " hfooter-dk" : " hfooter-lt"}`}>
        <motion.div
          className="hfgrid"
          initial="hidden"
          whileInView="visible"
          viewport={{ once:true, amount:0.15 }}
          variants={{ hidden:{}, visible:{ transition:{ staggerChildren:0.07 } } }}
        >
          {FEATURES.map(({ icon, title, desc, path }) => (
            <motion.div
              key={title}
              className={`fcard${isDark ? " fcard-dk" : " fcard-lt"}`}
              onClick={() => navigate(path)}
              variants={{
                hidden:  { opacity:0, y:22 },
                visible: { opacity:1, y:0, transition:{ duration:0.5 } },
              }}
              whileHover={{ y:-8, scale:1.03 }}
              transition={{ type:"spring", stiffness:320, damping:22 }}
            >
              <span className="fcard-ico">{icon}</span>
              <strong className={`fcard-ttl${isDark ? " fcard-ttl-dk" : " fcard-ttl-lt"}`}>{title}</strong>
              <p className={`fcard-dsc${isDark ? " fcard-dsc-dk" : " fcard-dsc-lt"}`}>{desc}</p>
            </motion.div>
          ))}
        </motion.div>

        <p className={`hcopy${isDark ? " hcopy-dk" : " hcopy-lt"}`}>
          © 2026 Travel Genie · Built for magical adventures.
        </p>
      </footer>
    </div>
  );
}
