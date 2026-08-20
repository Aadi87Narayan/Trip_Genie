import React, { useState } from "react";
import { generateTrip } from "../services/api";

const Itinerary = () => {
  const [destination, setDestination] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!destination) {
      alert("Enter a destination first!");
      return;
    }

    setLoading(true);
    setResult("");

    try {
      const res = await generateTrip({
        destination,
      });

      setResult(res.data.content);
    } catch (err) {
      console.error(err);
      setResult("❌ Server error. Try again.");
    }

    setLoading(false);
  };

  return (
    <div className="container center">
      <h2>🧞 Trip Genie</h2>

      <input
        placeholder="Where do you want to go, my AAKA?"
        value={destination}
        onChange={(e) => setDestination(e.target.value)}
      />

      <button onClick={generate}>Generate</button>

      {loading ? <p>✨ Genie is thinking...</p> : <pre>{result}</pre>}
    </div>
  );
};

export default Itinerary;