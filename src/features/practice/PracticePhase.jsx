// src/features/practice/PracticePhase.jsx
import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import './PlayPhase.css';
import GuidedPractice      from './GuidedPractice.jsx';
import IndependentPractice from './IndependentPractice.jsx';
import TimedChallenge      from './TimedChallenge.jsx';
import BossBattle          from './BossBattle.jsx';
import Button              from '../../components/Button.jsx';
import { WORLDS, PLAY_MODES, XP_REWARDS } from '../../config/worlds.config.js';
import { generateModeQuestions } from '../../core/questions/questionFactory.js';
import { calcStars } from '../../core/questions/questionBank.js';

function StarRow({ stars }) {
  return (
    <div className="star-rating" style={{ fontSize: '1.2rem', margin: 0 }}>
      {[0, 1, 2].map(i => <span key={i} className={i < stars ? 'star-filled' : 'star-empty'}>⭐</span>)}
    </div>
  );
}

// ── World selector ────────────────────────────────────────────────────────
function WorldSelector({ onSelect, worldProgress }) {
  return (
    <div className="play-map-wrap">
      <div className="play-map-card">
        <h2 className="headline play-map-title">Choose Your World 🌍</h2>
        <div className="world-grid">
          {WORLDS.map(world => {
            const prog = worldProgress[world.id] ?? {};
            const stars = prog.correct !== undefined ? calcStars(prog.correct ?? 0, prog.total ?? 1) : 0;
            const isComplete = prog.correct !== undefined && prog.correct >= Math.ceil((prog.total ?? 1) * 0.7);

            return (
              <motion.div
                key={world.id}
                className={`world-card glass-card ${isComplete ? 'completed' : ''}`}
                whileHover={{ y: -4, boxShadow: `0 8px 24px ${world.accent}55` }}
                onClick={() => onSelect(world)}
                style={{ borderColor: `${world.accent}44`, cursor: 'pointer' }}
              >
                {isComplete && (
                  <span className="badge-pill" style={{ position: 'absolute', top: 10, right: 10, padding: '2px 8px', fontSize: '0.72rem' }}>
                    ✓ Complete
                  </span>
                )}
                <div className="world-emoji">{world.emoji}</div>
                <div className="world-name" style={{ color: world.accent }}>{world.name}</div>
                <div className="world-desc">{world.description}</div>
                {prog.correct !== undefined && <StarRow stars={stars} />}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Mode selector ─────────────────────────────────────────────────────────
function ModeSelector({ world, onSelect, onBack }) {
  return (
    <div className="play-map-wrap">
      <div className="play-map-card">
        <button
          onClick={onBack}
          className="btn-outline"
          style={{ alignSelf: 'flex-start', marginBottom: 8, padding: '6px 14px', minHeight: 36 }}
        >
          ← Back to Worlds
        </button>
        <h2 className="headline play-map-title">{world.emoji} {world.name}</h2>
        <div className="mode-grid">
          {PLAY_MODES.map(mode => (
            <motion.div
              key={mode.id}
              className="mode-card glass-card"
              whileHover={{ y: -3, borderColor: 'var(--gold)' }}
              onClick={() => onSelect(mode)}
              style={{ cursor: 'pointer' }}
            >
              <div className="mode-icon" style={{ fontSize: '2.4rem' }}>{mode.icon}</div>
              <div className="mode-name" style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', color: 'var(--gold)' }}>
                {mode.name}
              </div>
              <div className="mode-desc" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{mode.desc}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── World complete ────────────────────────────────────────────────────────
function WorldComplete({ world, result, onPlayAgain, onChooseWorld, onReflect }) {
  const stars = calcStars(result.correct, result.total);
  return (
    <div className="play-done-wrap">
      <motion.div
        className="glass-card play-done-card"
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        <div className="play-done-icon">{world.emoji}</div>
        <h2 className="headline play-done-title">{world.name} Complete!</h2>
        <StarRow stars={stars} />

        <div className="play-done-stats">
          <div className="stat-pill">
            <span>Score:</span>
            <strong>{result.correct}/{result.total}</strong>
          </div>
          <div className="stat-pill">
            <span>XP:</span>
            <strong style={{ color: 'var(--gold)' }}>+{result.xp}</strong>
          </div>
        </div>

        {result.boss && !result.lost && (
          <p style={{ color: 'var(--gold)', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.05rem' }}>
            👑 Boss Defeated! +{XP_REWARDS.BOSS_WIN} Bonus XP
          </p>
        )}

        <div className="trophy-actions">
          <Button variant="outline" size="sm" onClick={onPlayAgain}>🔄 Replay</Button>
          <Button variant="outline" size="sm" onClick={onChooseWorld}>🌍 Worlds</Button>
          <Button variant="primary" className="play-done-cta" onClick={onReflect}>📓 Reflect</Button>
        </div>
      </motion.div>
    </div>
  );
}

// ── Main PracticePhase ────────────────────────────────────────────────────────
export default function PracticePhase({ onComplete, playNarration }) {
  const [screen, setScreen] = useState('worlds');
  const [selectedWorld, setSelectedWorld] = useState(null);
  const [selectedMode, setSelectedMode] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [worldProgress, setWorldProgress] = useState({});
  const [lastResult, setLastResult] = useState(null);

  const handleWorldSelect = w => { setSelectedWorld(w); setScreen('modes'); };
  const handleModeSelect = m => {
    setSelectedMode(m);
    setQuestions(generateModeQuestions(selectedWorld.id, m.questionCount, { excludeHard: m.id === 'guided', preferBoss: m.id === 'boss' }));
    setScreen('playing');
  };
  const handleGameComplete = useCallback(result => {
    setLastResult(result);
    setWorldProgress(prev => ({ ...prev, [selectedWorld.id]: result }));
    setScreen('worldComplete');
  }, [selectedWorld]);

  const renderGame = () => {
    const props = { questions, worldAccent: selectedWorld?.accent, onComplete: handleGameComplete, playNarration };
    switch (selectedMode?.id) {
      case 'guided':      return <GuidedPractice      {...props} />;
      case 'independent': return <IndependentPractice {...props} />;
      case 'timed':       return <TimedChallenge      {...props} />;
      case 'boss':        return <BossBattle          {...props} world={selectedWorld} />;
      default: return null;
    }
  };

  return (
    <div className="play-wrap">
      {screen === 'worlds' && (
        <motion.div key="worlds" style={{ width: '100%', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <WorldSelector onSelect={handleWorldSelect} worldProgress={worldProgress} />
        </motion.div>
      )}
      {screen === 'modes' && selectedWorld && (
        <motion.div key="modes" style={{ width: '100%', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <ModeSelector world={selectedWorld} onSelect={handleModeSelect} onBack={() => setScreen('worlds')} />
        </motion.div>
      )}
      {screen === 'playing' && (
        <motion.div key="playing" style={{ width: '100%', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {/* Top Floating Pink Topic Badge */}
          <div className="play-topic-badge">
            <span className="topic-icon">{selectedWorld?.emoji}</span>
            <span>{selectedWorld?.name} · {selectedMode?.name}</span>
          </div>
          {renderGame()}
        </motion.div>
      )}
      {screen === 'worldComplete' && lastResult && selectedWorld && (
        <motion.div key="complete" style={{ width: '100%', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <WorldComplete world={selectedWorld} result={lastResult}
            onPlayAgain={() => handleModeSelect(selectedMode)}
            onChooseWorld={() => setScreen('worlds')}
            onReflect={onComplete} />
        </motion.div>
      )}
    </div>
  );
}
