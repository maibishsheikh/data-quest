// src/features/simulate/SimulatePhase.jsx
import React, { useState, useEffect, useRef } from 'react';
import './SimulatePhase.css';
import DataDetective from './simulations/DataDetective.jsx';
import ScaleBalanceSim from './simulations/ScaleBalanceSim.jsx';
import ScaleMagnifierSim from './simulations/ScaleMagnifierSim.jsx';
import BuildTheBar from './simulations/BuildTheBar.jsx';
import { sounds } from '../../utils/audio.js';
import { simulationStationNarration } from '../../utils/narration.js';

const STATIONS = [
  { id: 0, label: 'A', name: 'Data Detective', icon: '🔍', desc: 'Reveal process clues about a bar graph' },
  { id: 1, label: 'B', name: 'Scale Balance', icon: '⚖️', desc: 'Tilt the dual balance scale' },
  { id: 2, label: 'C', name: 'Scale Inspector', icon: '🔎', desc: 'Inspect grid tick marks and midpoints' },
  { id: 3, label: 'D', name: 'Build the Bar', icon: '📊', desc: 'Construct a full bar graph from raw data' },
];

export default function SimulatePhase({ onComplete, playNarration }) {
  const [activeStation, setActiveStation] = useState(0);
  const [stationScores, setStationScores] = useState({});
  const [completed, setCompleted] = useState(new Set());
  const [showDone, setShowDone] = useState(false);
  const narrationFiredRef = useRef(new Set());

  useEffect(() => {
    if (!narrationFiredRef.current.has(activeStation)) {
      narrationFiredRef.current.add(activeStation);
      const segs = simulationStationNarration(activeStation);
      if (segs && segs.length) playNarration?.(segs);
    }
  }, [activeStation, playNarration]);

  const handleStationComplete = (score = 3) => {
    sounds.correct?.();
    const nextCompleted = new Set(completed).add(activeStation);
    setStationScores(prev => ({ ...prev, [activeStation]: score }));
    setCompleted(nextCompleted);

    if (nextCompleted.size >= STATIONS.length) {
      sounds.fanfare?.();
      setShowDone(true);
      return;
    }

    if (activeStation < STATIONS.length - 1) {
      setTimeout(() => setActiveStation(prev => prev + 1), 600);
    }
  };

  const goToPrev = () => {
    sounds.click?.();
    setActiveStation(prev => Math.max(0, prev - 1));
  };

  const goToNext = () => {
    sounds.click?.();
    if (activeStation < STATIONS.length - 1) {
      setActiveStation(prev => prev + 1);
    } else {
      sounds.fanfare?.();
      onComplete?.();
    }
  };

  const handleSkipToPractice = () => {
    sounds.click?.();
    onComplete?.();
  };

  const s = activeStation;

  if (showDone) {
    const totalScore = Object.values(stationScores).reduce((a, b) => a + b, 0);
    return (
      <div className="sim-wrap">
        <div className="sim-card glass-card" style={{ textAlign: 'center', maxWidth: 580, margin: 'auto' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: 8 }}>🏆</div>
          <h2 className="headline" style={{ color: 'var(--gold)', marginBottom: 6 }}>
            Simulation Mastery Complete! 🎉
          </h2>
          <p className="body-text" style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
            Total Earned: {totalScore} / 12 Stars ⭐
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24, width: '100%' }}>
            {STATIONS.map(st => (
              <div
                key={st.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 18px',
                  background: 'rgba(255,255,255,0.06)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem' }}>
                  {st.icon} {st.name}
                </span>
                <span style={{ color: 'var(--gold)', fontSize: '1.2rem' }}>⭐ ⭐ ⭐</span>
              </div>
            ))}
          </div>

          <button className="btn-primary" onClick={() => { sounds.fanfare?.(); onComplete?.(); }}>
            Continue to Practice! 🎮
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="sim-wrap">
      <div className="sim-card glass-card">
        {/* Station Tab Row & Quick Skip */}
        <div className="sim-header-row">
          <div className="sim-tabs" role="tablist">
            {STATIONS.map(st => {
              const isCurrent = s === st.id;
              const isDone = completed.has(st.id);

              return (
                <button
                  key={st.id}
                  role="tab"
                  aria-selected={isCurrent}
                  className={`sim-tab ${isCurrent ? 'active' : ''} ${isDone ? 'done' : ''}`}
                  onClick={() => {
                    sounds.click?.();
                    setActiveStation(st.id);
                  }}
                  aria-label={`Station ${st.label}: ${st.name}`}
                >
                  <span className="tab-icon">{isDone ? '✅' : st.icon}</span>
                  <span className="tab-name">{st.name}</span>
                </button>
              );
            })}
          </div>

          <button
            className="btn-outline sim-skip-btn"
            onClick={handleSkipToPractice}
            title="Jump directly to Practice Phase"
          >
            Practice Phase →
          </button>
        </div>

        {/* Station Area */}
        <div className="sim-station-area" role="tabpanel" key={s}>
          {s === 0 && <DataDetective onComplete={handleStationComplete} />}
          {s === 1 && <ScaleBalanceSim onComplete={handleStationComplete} />}
          {s === 2 && <ScaleMagnifierSim onComplete={handleStationComplete} />}
          {s === 3 && <BuildTheBar onComplete={handleStationComplete} />}
        </div>

        {/* Footer Nav & Progress Dots */}
        <div className="sim-footer">
          <button className="btn-outline" onClick={goToPrev} disabled={s === 0}>
            ← Previous Station
          </button>

          <div className="sim-progress-dots">
            {STATIONS.map(st => (
              <span
                key={st.id}
                className={`sim-dot ${s === st.id ? 'active' : ''} ${completed.has(st.id) ? 'done' : ''}`}
                onClick={() => setActiveStation(st.id)}
                style={{ cursor: 'pointer' }}
                title={`Go to ${st.name}`}
              />
            ))}
          </div>

          {s < STATIONS.length - 1 ? (
            <button className="btn-primary" onClick={goToNext}>
              Next Station →
            </button>
          ) : (
            <button className="btn-primary" onClick={goToNext}>
              Start Practicing! 🎮
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
