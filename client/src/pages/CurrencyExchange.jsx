import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { fetchExchangeRates } from "../services/api";
import "./CurrencyExchange.css";

const popularCurrencies = ["USD", "EUR", "GBP", "INR", "JPY", "AUD", "CAD", "AED", "CHF", "CNY"];

const CurrencyExchange = () => {
  const [baseCurrency, setBaseCurrency] = useState("USD");
  const [targetCurrency, setTargetCurrency] = useState("INR");
  const [amount, setAmount] = useState(1);
  const [rates, setRates] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Credits System State
  const [credits, setCredits] = useState(1000); // Initial credits
  const nativeCurrency = "INR";
  const [rechargeAmount, setRechargeAmount] = useState(500);
  const [showUPI, setShowUPI] = useState(false);

  useEffect(() => {
    getRates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseCurrency]);

  const getRates = async () => {
    setLoading(true);
    try {
      const response = await fetchExchangeRates(baseCurrency);
      setRates(response.data.rates || {});
      setError("");
    } catch (err) {
      console.error("Exchange fetch error:", err);
      setError("Unable to fetch live exchange rates right now.");
    } finally {
      setLoading(false);
    }
  };

  const handleSwap = () => {
    setBaseCurrency(targetCurrency);
    setTargetCurrency(baseCurrency);
  };

  const convertedAmount = rates[targetCurrency] ? (amount * rates[targetCurrency]).toFixed(2) : "0.00";

  // Credits Conversion Logic
  const creditsInDestinationValue = (credits * (rates[targetCurrency] || 1)).toFixed(2);

  const handleUPIRecharge = () => {
    setShowUPI(true);
    setTimeout(() => {
      setCredits(prev => prev + Number(rechargeAmount));
      setShowUPI(false);
      alert(`₹${rechargeAmount} added successfully via UPI! Your new balance is ${credits + Number(rechargeAmount)} credits.`);
    }, 2000);
  };

  return (
    <main className="exchange-page">
      <section className="exchange-hero">
        <div className="hero-content">
          <p className="eyebrow">TripGenie Finance</p>
          <h1>Magical Financial Hub</h1>
          <p>Live rates, Credit conversion, and UPI payments for seamless travel.</p>
        </div>
      </section>

      <div className="finance-grid">
        {/* Converter Card */}
        <section className="exchange-container">
          <motion.div 
            className="converter-card glass"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h3>Live Currency Converter</h3>
            {error && <p className="form-error">{error}</p>}
            
            <div className="converter-inputs">
              <div className="input-group">
                <label>Amount</label>
                <input 
                  type="number" 
                  value={amount} 
                  onChange={(e) => setAmount(Number(e.target.value) || 0)} 
                  min="0"
                />
              </div>
              
              <div className="input-group">
                <label>From</label>
                <select value={baseCurrency} onChange={(e) => setBaseCurrency(e.target.value)}>
                  {popularCurrencies.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <button className="swap-btn" onClick={handleSwap}>🔄</button>

              <div className="input-group">
                <label>To</label>
                <select value={targetCurrency} onChange={(e) => setTargetCurrency(e.target.value)}>
                  {popularCurrencies.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="converter-result">
              {loading ? (
                <div className="loader-genie">🧞</div>
              ) : (
                <>
                  <p>{amount} {baseCurrency} equals</p>
                  <h2 className="glow-text">{convertedAmount} {targetCurrency}</h2>
                  <p className="rate-info">1 {baseCurrency} = {rates[targetCurrency]?.toFixed(4)} {targetCurrency}</p>
                </>
              )}
            </div>
          </motion.div>
        </section>

        {/* Credits & UPI Card */}
        <section className="credits-container">
          <motion.div 
            className="credits-card glass"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h3>Genie Credits Wallet</h3>
            <div className="wallet-balance">
              <span className="balance-label">Current Balance</span>
              <h2 className="balance-amount">✨ {credits.toLocaleString()}</h2>
              <p className="balance-conversion">≈ {creditsInDestinationValue} {targetCurrency} in Destination</p>
            </div>

            <div className="recharge-section">
              <label>Recharge via UPI (INR)</label>
              <div className="recharge-input">
                <input 
                  type="number" 
                  value={rechargeAmount} 
                  onChange={(e) => setRechargeAmount(e.target.value)}
                />
                <button className="btn-glow" onClick={handleUPIRecharge} disabled={showUPI}>
                  {showUPI ? "Processing..." : "Add via UPI"}
                </button>
              </div>
              {showUPI && (
                <motion.div className="upi-modal glass" initial={{scale:0.9, opacity:0}} animate={{scale:1, opacity:1}}>
                  <div className="upi-content">
                    <div className="upi-logo">UPI</div>
                    <p>Scan or Pay via your UPI App</p>
                    <div className="qr-placeholder">📱</div>
                    <small>Simulating payment secure connection...</small>
                  </div>
                </motion.div>
              )}
            </div>

            <div className="native-conversion">
              <p>Your Native Currency: <strong>{nativeCurrency}</strong></p>
              <small>Credits are automatically converted based on your current destination.</small>
            </div>
          </motion.div>
        </section>
      </div>

      {/* Popular Rates Strip */}
      <section className="rates-strip glass" style={{ marginBottom: '30px' }}>
        <h3 className="rates-title">Popular Conversions from {baseCurrency}</h3>
        <div className="grid-container">
          {popularCurrencies.filter(c => c !== baseCurrency).slice(0, 6).map((currency) => (
            <motion.div key={currency} className="rate-card glass" whileHover={{ y: -5 }}>
              <span className="currency-badge">{currency}</span>
              <h4>{(amount * (rates[currency] || 0)).toFixed(2)}</h4>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Trip Budget Brain */}
      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginTop: '20px' }}>
        <div className="budget-tracker glass-premium" style={{ padding: '30px', borderRadius: '24px' }}>
          <h2 style={{ color: '#00d4ff', marginBottom: '20px' }}>📊 Trip Budget Tracker</h2>
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '16px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span>Total Budget</span>
              <strong>$5,000</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: '#facc15' }}>
              <span>Spent</span>
              <strong>$3,240</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4ade80' }}>
              <span>Remaining</span>
              <strong>$1,760</strong>
            </div>
            <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', marginTop: '16px', overflow: 'hidden' }}>
              <div style={{ width: '65%', height: '100%', background: 'var(--gradient-primary)' }}></div>
            </div>
          </div>
          
          <h4 style={{ marginBottom: '16px' }}>Expenses by Category</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <li style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px' }}>
              <span>✈️ Flights</span> <span>$1,200</span>
            </li>
            <li style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px' }}>
              <span>🏨 Accommodation</span> <span>$1,500</span>
            </li>
            <li style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px' }}>
              <span>🍔 Food & Dining</span> <span>$340</span>
            </li>
            <li style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px' }}>
              <span>🚕 Transport</span> <span>$200</span>
            </li>
          </ul>
          <button className="btn-glow-premium full-width mt-4" style={{ marginTop: '20px' }}>+ Add Expense</button>
        </div>

        <div className="expense-splitter glass-premium" style={{ padding: '30px', borderRadius: '24px' }}>
          <h2 style={{ color: '#00d4ff', marginBottom: '20px' }}>🤝 Split Expenses</h2>
          <p style={{ color: '#a0aec0', marginBottom: '20px' }}>Group travel? Genie calculates who owes what.</p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '16px', borderLeft: '4px solid #facc15' }}>
              <strong style={{ display: 'block', marginBottom: '4px' }}>Sarah owes You</strong>
              <span style={{ fontSize: '1.2rem', color: '#facc15' }}>$120.50</span>
              <p style={{ fontSize: '0.8rem', color: '#a0aec0', marginTop: '4px' }}>For: Dinner at Omoide Yokocho, Taxi</p>
            </div>
            
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '16px', borderLeft: '4px solid #f87171' }}>
              <strong style={{ display: 'block', marginBottom: '4px' }}>You owe Mike</strong>
              <span style={{ fontSize: '1.2rem', color: '#f87171' }}>$45.00</span>
              <p style={{ fontSize: '0.8rem', color: '#a0aec0', marginTop: '4px' }}>For: Museum Tickets</p>
            </div>
          </div>
          
          <button className="btn-secondary full-width mt-4" style={{ marginTop: '20px' }}>Send Reminders</button>
        </div>
      </section>
    </main>
  );
};

export default CurrencyExchange;
