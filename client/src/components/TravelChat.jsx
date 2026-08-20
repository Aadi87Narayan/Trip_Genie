import React, { useState, useEffect } from "react";
import { sendChatMessage } from "../services/api";

const TravelChat = () => {
  const [open, setOpen] = useState(false);
  const [destination, setDestination] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("tripgenie-chat-history");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) {
          // Check if there was a destination mentioned recently
          const lastDest = parsed.find(p => p.role === "user" && p.text.toLowerCase().includes("trip"))?.text || "your last trip";
          
          setMessages([
            { role: "assistant", text: `Welcome back! Last time we were talking about ${lastDest} — want to continue?` },
            ...parsed
          ]);
        } else {
          setMessages([{ role: "assistant", text: "Ask me about budgets, hidden gems, do's and don'ts, bookings, or local phrases." }]);
        }
      } catch (e) {
        setMessages([{ role: "assistant", text: "Ask me about budgets, hidden gems, do's and don'ts, bookings, or local phrases." }]);
      }
    } else {
      setMessages([{ role: "assistant", text: "Ask me about budgets, hidden gems, do's and don'ts, bookings, or local phrases." }]);
    }
  }, []);

  const saveMessages = (newMessages) => {
    setMessages(newMessages);
    const historyToSave = newMessages.filter(m => !m.text.includes("Welcome back!")).slice(-10);
    localStorage.setItem("tripgenie-chat-history", JSON.stringify(historyToSave));
  };

  const submitMessage = async (msgText) => {
    if (!msgText.trim()) return;

    const userMessage = { role: "user", text: msgText.trim() };
    const currentMessages = [...messages, userMessage];
    saveMessages(currentMessages);
    setMessage("");
    setLoading(true);

    try {
      const response = await sendChatMessage({
        destination,
        message: userMessage.text,
      });
      saveMessages([...currentMessages, { role: "assistant", text: response.data.reply }]);
    } catch (error) {
      saveMessages([
        ...currentMessages,
        { role: "assistant", text: "I could not reach the travel brain right now. Check the server." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const QUICK_COMMANDS = [
    { label: "🌍 Surprise me", prompt: "Pick a random amazing destination and tell me why I should go." },
    { label: "📅 Plan weekend trip", prompt: "Plan a quick weekend getaway itinerary." },
    { label: "💰 Budget trip ideas", prompt: "Give me some budget-friendly trip ideas." }
  ];

  return (
    <div className={`travel-chat ${open ? "travel-chat-open" : ""}`}>
      {open && (
        <section className="travel-chat-panel glass-premium" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
          <div className="travel-chat-header">
            <div>
              <span style={{ color: 'var(--accent-cyan)' }}>AI travel desk</span>
              <strong>TripGenie</strong>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" style={{ background: 'transparent', fontSize: '1.2rem', color: '#fff' }}>
              &times;
            </button>
          </div>

          <input
            className="travel-chat-destination"
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            placeholder="Destination context (e.g. Tokyo)"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
          />

          <div className="travel-chat-log">
            {messages.map((item, index) => (
              <p key={`${item.role}-${index}`} className={`chat-${item.role}`}>
                {item.text}
              </p>
            ))}
            {loading && <p className="chat-assistant"><span className="loader-genie" style={{ fontSize: '1.2rem', verticalAlign: 'middle' }}>🧞</span> Thinking...</p>}
          </div>

          <div className="chat-quick-commands" style={{ display: 'flex', gap: '8px', padding: '0 14px 10px', overflowX: 'auto' }}>
            {QUICK_COMMANDS.map((cmd, idx) => (
              <button 
                key={idx} 
                onClick={() => submitMessage(cmd.prompt)}
                style={{
                  whiteSpace: 'nowrap',
                  padding: '6px 10px',
                  borderRadius: '12px',
                  border: '1px solid rgba(123, 87, 255, 0.4)',
                  background: 'rgba(123, 87, 255, 0.1)',
                  color: '#e8edff',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  transition: '0.2s'
                }}
                onMouseOver={(e) => e.target.style.background = 'rgba(123, 87, 255, 0.3)'}
                onMouseOut={(e) => e.target.style.background = 'rgba(123, 87, 255, 0.1)'}
              >
                {cmd.label}
              </button>
            ))}
          </div>

          <form className="travel-chat-form" onSubmit={(e) => { e.preventDefault(); submitMessage(message); }}>
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask about your trip..."
            />
            <button type="submit" className="btn-glow-premium" style={{ padding: '0 16px', borderRadius: '8px' }}>Send</button>
          </form>
        </section>
      )}

      <button className="travel-chat-toggle creepy-orb-button" style={{ padding: 0 }} type="button" onClick={() => setOpen((current) => !current)}>
        <div className="creepy-eye"></div>
      </button>
    </div>
  );
};

export default TravelChat;
