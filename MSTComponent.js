import React, { useState } from "react";

export default function MSTComponent() {
  const [inputText, setInputText] = useState("");
  const [imgSrc, setImgSrc] = useState(null);
  const [error, setError] = useState(null);

  // Parse user input into edges
  const parseEdges = (text) => {
    const edges = [];
    const lines = text.split("\n");
    for (let line of lines) {
      line = line.trim();
      if (!line) continue;

      const parts = line.split(",");
      if (parts.length !== 3) continue;

      const [u, v, w] = parts.map(p => p.trim());
      if (!u || !v || isNaN(w)) continue;

      edges.push([u, v, parseFloat(w)]);
    }
    return edges;
  };

  const handleSubmit = async () => {
    setError(null);
    const edges = parseEdges(inputText);
    if (edges.length === 0) {
      setError("No valid edges provided!");
      return;
    }

    try {
      const res = await fetch("http://127.0.0.1:5000/mst", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ edges }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.message || "MST calculation failed!");
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setImgSrc(url);
    } catch (err) {
      setError("Error connecting to backend!");
    }
  };

  return (
    <div>
      <h2>Calculate MST</h2>
      <textarea
        rows={8}
        cols={40}
        placeholder="Enter edges: u,v,w per line (e.g., A,B,5)"
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
      />
      <br />
      <button onClick={handleSubmit}>Calculate MST</button>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {imgSrc && (
        <div>
          <h3>MST Graph</h3>
          <img src={imgSrc} alt="MST" style={{ maxWidth: "500px" }} />
          <br />
          <a href={imgSrc} download="mst.png">
            Download MST Graph
          </a>
        </div>
      )}
    </div>
  );
}
