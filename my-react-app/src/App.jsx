import React, { useState } from "react";
import Visualizer from "./components/Visualizer";
import "./Visualizer.css";

const App = () => {
  const [arraySize, setArraySize] = useState(14);
  const [speed, setSpeed] = useState(160);
  const [seed, setSeed] = useState("");
  const [keyTrigger, setKeyTrigger] = useState(0); // re-generate trigger

  return (
    <div className="app" role="application" aria-label="Insertion sort visualizer">
      <div className="top">
        <h1>Insertion Sort Visualizer</h1>
        <div style={{ flex: 1 }}></div>

        <div className="controls">
          <label>
            Array size
            <input
              type="range"
              min="6"
              max="32"
              value={arraySize}
              onChange={(e) => setArraySize(Number(e.target.value))}
            />
          </label>

          <label>
            Speed (ms)
            <input
              type="range"
              min="20"
              max="800"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            />
          </label>

          <label>
            Random seed (optional)
            <input
              type="number"
              placeholder="seed"
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
            />
          </label>

          <button
            className="small"
            onClick={() => setKeyTrigger((prev) => prev + 1)}
          >
            New Array
          </button>
        </div>
      </div>

      <Visualizer
        arraySize={arraySize}
        speed={speed}
        seed={seed}
        keyTrigger={keyTrigger}
      />

      <div className="footer">
        <div>
          Algorithm: <strong>Insertion Sort</strong> — stable, in-place, O(n²)
          worst-case
        </div>
        <div>Tip: Use Step to walk through each comparison.</div>
      </div>
    </div>
  );
};

export default App;
