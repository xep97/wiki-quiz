"use client";

import { useState, useEffect } from "react";

export default function Page() {
  const [q, setQ] = useState(null);
  const [locked, setLocked] = useState(null);
  const [scores, setScores] = useState([0, 0, 0, 0]);
  const [status, setStatus] = useState("Press a buzzer to lock a player.");

  async function load() {
    setLocked(null);
    setStatus("Press a buzzer to lock a player.");

    const res = await fetch("/api/question");
    const data = await res.json();
    setQ(data);
  }

  function lockPlayer(p) {
    if (locked) return;
    setLocked(p);
    setStatus(`Player ${p} locked — choose an answer.`);
  }

  function chooseAnswer(idx) {
    if (!q || locked === null) return;

    const correct = q.answerIndex;

    if (idx === correct) {
      setStatus(`Player ${locked} is correct! +10 points`);
      setScores(prev => {
        const arr = [...prev];
        arr[locked - 1] += 10;
        return arr;
      });
    } else {
      setStatus(`Wrong! Correct answer: "${q.choices[correct]}"`);
      setScores(prev => {
        const arr = [...prev];
        arr[locked - 1] -= 2;
        return arr;
      });
    }
  }

  useEffect(() => {
    load();
  }, []);

  // keyboard buzzers
  useEffect(() => {
    function onKey(e) {
      const k = e.key.toLowerCase();
      if (k === "q") lockPlayer(1);
      if (k === "p") lockPlayer(2);
      if (k === "a") lockPlayer(3);
      if (k === "l") lockPlayer(4);
      if (k === "n") load();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 20 }}>
      <h1>Wiki Quiz</h1>
      <p style={{ opacity: 0.7 }}>Questions generated from Wikipedia</p>

      {!q && <p>Loading…</p>}

      {q && (
        <>
          {/* Question Box */}
          <div
            style={{
              background: "#102040",
              padding: 20,
              borderRadius: 12,
              marginBottom: 20
            }}
          >
            <div style={{ display: "flex", gap: 16 }}>
              <div
                style={{
                  width: 140,
                  height: 100,
                  background: "#091226",
                  borderRadius: 8,
                  overflow: "hidden"
                }}
              >
                {q.thumbnail ? (
                  <img
                    src={q.thumbnail}
                    alt=""
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover"
                    }}
                  />
                ) : (
                  <div style={{ padding: 8, opacity: 0.7 }}>No image</div>
                )}
              </div>

              <div style={{ flex: 1 }}>
                <p>{q.questionText}</p>

                {/* Answer Choices */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 10,
                    marginTop: 10
                  }}
                >
                  {q.choices.map((choice, i) => (
                    <button
                      key={i}
                      disabled={locked === null}
                      onClick={() => chooseAnswer(i)}
                      style={{
                        padding: 12,
                        background: locked === null ? "#1a2d55" : "#0c1730",
                        border: "2px solid #243a62",
                        borderRadius: 8,
                        color: "white",
                        fontWeight: 600
                      }}
                    >
                      {choice}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <p style={{ marginTop: 10 }}>
              Source:{" "}
              <a href={q.pageUrl} target="_blank" style={{ color: "#8ab3ff" }}>
                Wikipedia
              </a>
            </p>
          </div>

          {/* Buzzers */}
          <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
            <button
              style={{
                flex: 1,
                padding: 12,
                background: "#ff4757",
                color: "white",
                border: "none",
                borderRadius: 8,
                fontWeight: "bold"
              }}
              onClick={() => lockPlayer(1)}
            >
              Player 1 (Q)
            </button>
            <button
              style={{
                flex: 1,
                padding: 12,
                background: "#2a6cff",
                color: "white",
                borderRadius: 8,
                border: "none",
                fontWeight: "bold"
              }}
              onClick={() => lockPlayer(2)}
            >
              Player 2 (P)
            </button>
            <button
              style={{
                flex: 1,
                padding: 12,
                background: "#2fd28f",
                color: "black",
                borderRadius: 8,
                border: "none",
                fontWeight: "bold"
              }}
              onClick={() => lockPlayer(3)}
            >
              Player 3 (A)
            </button>
            <button
              style={{
                flex: 1,
                padding: 12,
                background: "#ffb84d",
                color: "black",
                borderRadius: 8,
                border: "none",
                fontWeight: "bold"
              }}
              onClick={() => lockPlayer(4)}
            >
              Player 4 (L)
            </button>
          </div>

          {/* Status */}
          <p style={{ opacity: 0.7, marginBottom: 20 }}>{status}</p>

          {/* Next Question */}
          <button
            onClick={load}
            style={{
              padding: "10px 16px",
              background: "#24345c",
              borderRadius: 8,
              border: "none",
              color: "white",
              marginBottom: 20
            }}
          >
            Next Question
          </button>

          {/* Scoreboard */}
          <div style={{ display: "flex", gap: 10 }}>
            {scores.map((s, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  background: "#0c1428",
                  padding: 10,
                  borderRadius: 8,
                  textAlign: "center"
                }}
              >
                <div style={{ opacity: 0.7 }}>Player {i + 1}</div>
                <div style={{ fontSize: 20, fontWeight: "bold" }}>{s}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
