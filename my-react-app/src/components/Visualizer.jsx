import React, { useEffect, useState, useRef } from "react";

const Visualizer = ({ arraySize, speed, seed, keyTrigger }) => {
  const [array, setArray] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [status, setStatus] = useState("Ready — generate an array and press Start.");
  const [stepMode, setStepMode] = useState(false);
  const [waitingForStep, setWaitingForStep] = useState(false);
  const [shouldStop, setShouldStop] = useState(false);
  const [highlight, setHighlight] = useState({});
  const [explanation, setExplanation] = useState("");

  // local controls for size/manual input
  const [localSize, setLocalSize] = useState(arraySize || 10);
  const [manualMode, setManualMode] = useState(false);
  const [manualInput, setManualInput] = useState("");
  const stepResolverRef = useRef(null);

  // generate seeded random numbers
  const seededRandom = (seed) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };

  const generateArray = () => {
    // if manual mode and manualInput provided, try parse
    if (manualMode && manualInput.trim()) {
      const parts = manualInput
        .split(/[,\s]+/)
        .map((p) => p.trim())
        .filter(Boolean);
      const parsed = parts.map((p) => Number(p));
      if (parsed.some((n) => Number.isNaN(n))) {
        setStatus("Invalid manual input — please enter numbers separated by commas or spaces.");
        return;
      }
      setArray(parsed);
      setStatus(`Array of ${parsed.length} elements set from manual input.`);
      return;
    }

    const rng = seed ? seededRandom(Number(seed)) : Math.random;
    const arr = Array.from({ length: localSize }, () =>
      Math.floor(rng() * 90 + 10)
    );
    setArray(arr);
    setStatus(`Array of ${arr.length} elements generated.`);
  };

  useEffect(() => {
    // auto-generate when props/triggers change, only when not in manual mode
    if (!manualMode) generateArray();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyTrigger, arraySize, seed, localSize, manualMode]);

  const sleep = (ms) =>
    new Promise((resolve) => {
      let start = performance.now();
      function check() {
        if (shouldStop) {
          resolve();
          return;
        }
        if (!paused) {
          if (performance.now() - start >= ms) resolve();
          else requestAnimationFrame(check);
        } else requestAnimationFrame(check);
      }
      requestAnimationFrame(check);
    });

  const awaitStep = () =>
    new Promise((resolve) => {
      stepResolverRef.current = resolve;
      setWaitingForStep(true);
    });

  const handleStart = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setPaused(false);
    setStatus("Sorting...");

    let arr = [...array];
    const n = arr.length;

    for (let i = 1; i < n; i++) {
      if (shouldStop) break;
      let key = arr[i];
      let j = i - 1;
      setHighlight({ i, j, keyIndex: i });

      setExplanation(`Start iteration i=${i}: key = ${key}.`);
      if (stepMode) {
        await awaitStep();
        setWaitingForStep(false);
      } else await sleep(speed);

      while (j >= 0 && arr[j] > key) {
        if (shouldStop) break;
        setHighlight({ i, j, keyIndex: i, comparing: true });
        const a = arr[j];
        setExplanation(`Comparing array[${j}] = ${a} with key = ${key}. ${a} is greater, so it will be shifted right.`);
        setStatus(`Comparing: array[${j}] = ${arr[j]} > key (${key}) → shift`);
        if (stepMode) {
          await awaitStep();
          setWaitingForStep(false);
        } else await sleep(speed);

        arr[j + 1] = arr[j];
        setArray([...arr]);
        setHighlight({ i, j, keyIndex: i, shiftIndex: j + 1 });
        setExplanation(`Shifted value ${arr[j + 1]} from index ${j} to ${j + 1}.`);
        if (stepMode) {
          await awaitStep();
          setWaitingForStep(false);
        } else await sleep(speed / 1.5);
        j--;
      }

      arr[j + 1] = key;
      setArray([...arr]);
      setHighlight({ keyIndex: j + 1 });
      setExplanation(`Inserted key (${key}) at position ${j + 1}.`);
      setStatus(`Placed key (${key}) at position ${j + 1}`);
      if (stepMode) {
        await awaitStep();
        setWaitingForStep(false);
      } else await sleep(speed);
    }

    setHighlight({});
    setIsRunning(false);
    setStatus("Sorting complete — array is sorted.");
  };

  const handlePause = () => setPaused((p) => !p);
  const handleReset = () => {
    setShouldStop(true);
    setIsRunning(false);
    setPaused(false);
    generateArray();
  };

  const handleGenerateClick = () => {
    setShouldStop(true);
    setIsRunning(false);
    setPaused(false);
    // small timeout to clear shouldStop and then generate
    setTimeout(() => {
      setShouldStop(false);
      generateArray();
    }, 20);
  };

  const handleNextStep = () => {
    if (stepResolverRef.current) {
      stepResolverRef.current();
      stepResolverRef.current = null;
      setWaitingForStep(false);
    }
  };

  return (
    <div className="visual">
      <div className="canvas">
        {array.map((val, idx) => {
          const maxVal = Math.max(...array);
          const height = (val / maxVal) * 400;
          let cls = "bar default";
          if (highlight.keyIndex === idx) cls = "bar key";
          else if (highlight.shiftIndex === idx) cls = "bar shift";
          else if (highlight.j === idx || highlight.i === idx)
            cls = "bar comparing";

          return (
            <div key={idx} className={cls} style={{ height }}>
              <div className="label">{val}</div>
            </div>
          );
        })}
      </div>

        <div className="legend">
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Legend</div>
          <div className="row">
            <div className="key-box k-default"></div> Default element
          </div>
          <div className="row">
            <div className="key-box k-compare"></div> Comparing
          </div>
          <div className="row">
            <div className="key-box k-key"></div> Key
          </div>
          <div className="row">
            <div className="key-box k-shift"></div> Shifted element
          </div>

          <div style={{ marginTop: 12, marginBottom: 6 }}>
            <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input type="checkbox" checked={manualMode} onChange={(e) => setManualMode(e.target.checked)} /> Manual input
            </label>
          </div>

          <div style={{ display: manualMode ? "block" : "none", marginBottom: 8 }}>
            <div style={{ marginBottom: 6 }}>
              <small>Enter numbers separated by commas or spaces</small>
            </div>
            <input
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="e.g. 34, 12, 78, 5"
              style={{ width: "100%" }}
            />
          </div>

          <div style={{ display: !manualMode ? "block" : "none", marginBottom: 8 }}>
            <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
              Array size:
              <input
                type="number"
                min={1}
                max={200}
                value={localSize}
                onChange={(e) => setLocalSize(Number(e.target.value))}
                style={{ width: 80 }}
              />
            </label>
          </div>

          <div className="status">{status}</div>

          <div style={{ marginTop: "10px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button onClick={handleStart} disabled={isRunning || array.length === 0}>Start</button>
            <button onClick={handlePause} disabled={!isRunning}>
              {paused ? "Resume" : "Pause"}
            </button>
            <button className="warn" onClick={handleReset}>
              Reset
            </button>
            <button onClick={handleGenerateClick} disabled={isRunning}>Generate</button>
            <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <input type="checkbox" checked={stepMode} onChange={(e) => setStepMode(e.target.checked)} /> Step Mode
            </label>
            {stepMode && (
              <button onClick={handleNextStep} disabled={!waitingForStep && !isRunning}>Next</button>
            )}
          </div>

          <div style={{ marginTop: 12, padding: 8, border: "1px solid #ddd", borderRadius: 6, background: "#fafafa" }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Explanation</div>
            <div style={{ minHeight: 40 }}>{explanation || "Idle"}</div>
          </div>
        </div>
    </div>
  );
};

export default Visualizer;
