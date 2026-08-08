// src/components/IntroScreen.jsx
import React from 'react';
import './IntroScreen.css';

const JOURNEY = [
  { num: '01', icon: '🔍', label: 'Wonder',   desc: 'Spark your curiosity' },
  { num: '02', icon: '📖', label: 'Story',    desc: 'Hear the tale' },
  { num: '03', icon: '🧪', label: 'Simulate', desc: 'Explore & discover' },
  { num: '04', icon: '🎮', label: 'Practice', desc: 'Test your skills' },
  { num: '05', icon: '📓', label: 'Reflect',  desc: 'What did you learn?' },
];

export default function IntroScreen({ onStart, onBegin, onSelectPhase }) {
  const handleStart = onStart || onBegin;
  return (
    <div className="intro-wrap">
      {/* Top Badge */}
      <div className="intro-top-badge">
        ✨ Intellia Global · Data Handling Grade 4
      </div>

      {/* Main Title */}
      <h1 className="intro-title">
        <span className="text-orange">Data</span> <span className="text-white">Quest</span>
      </h1>
      <h2 className="intro-subtitle">Bar Graphs & Data Handling · Grade 4 Math</h2>

      {/* Mascot Row */}
      <div className="intro-mascot-row">
        <div className="intro-mascot-circle">🦉</div>
        <div className="intro-speech-bubble">
          Hi! I'm Tally the Owl.<br />Ready to explore bar graphs? 📊
        </div>
      </div>

      {/* Description */}
      <p className="intro-desc">
        Learn to read scales, compare bar heights, and build your own bar graphs with <span className="text-yellow">Data Quest</span>!
      </p>

      {/* Journey Card */}
      <div className="journey-card">
        <div className="journey-card-title">YOUR LEARNING JOURNEY · CLICK ANY PHASE TO START</div>

        <div className="journey-steps-container">
          <div className="journey-row top-row">
            {JOURNEY.slice(0, 3).map((j, i) => (
              <React.Fragment key={j.num}>
                <div
                  className="journey-step-item clickable-step"
                  onClick={() => onSelectPhase?.(j.label.toLowerCase())}
                  role="button"
                  tabIndex={0}
                  title={`Click to open ${j.label} phase`}
                >
                  <span className="journey-icon-circle">{j.icon}</span>
                  <div className="journey-text-col">
                    <span className="journey-item-title">{j.label}</span>
                    <span className="journey-item-desc">{j.desc}</span>
                  </div>
                </div>
                <span className={`journey-arrow ${i === 2 ? 'fade-arrow' : ''}`}>→</span>
              </React.Fragment>
            ))}
          </div>

          <div className="journey-row bottom-row">
            {JOURNEY.slice(3, 5).map((j, i) => (
              <React.Fragment key={j.num}>
                <div
                  className="journey-step-item clickable-step"
                  onClick={() => onSelectPhase?.(j.label.toLowerCase())}
                  role="button"
                  tabIndex={0}
                  title={`Click to open ${j.label} phase`}
                >
                  <span className="journey-icon-circle">{j.icon}</span>
                  <div className="journey-text-col">
                    <span className="journey-item-title">{j.label}</span>
                    <span className="journey-item-desc">{j.desc}</span>
                  </div>
                </div>
                {i === 0 && <span className="journey-arrow">→</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="intro-ctas">
        <button className="intro-cta-main" onClick={handleStart}>
          🚀 Begin Your Journey!
        </button>
      </div>

      {/* Bottom Cards */}
      <div className="intro-bottom-cards">
        <div className="bottom-card">
          <div className="bottom-card-icon" style={{ color: '#ff6b6b' }}>🎯</div>
          <div>100 Questions</div>
        </div>
        <div className="bottom-card">
          <div className="bottom-card-icon" style={{ color: '#feca57' }}>📊</div>
          <div>Bar Graphs</div>
        </div>
        <div className="bottom-card">
          <div className="bottom-card-icon" style={{ color: '#feca57' }}>✨</div>
          <div>Badges & XP</div>
        </div>
      </div>
    </div>
  );
}
