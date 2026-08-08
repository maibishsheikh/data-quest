// src/features/reflect/ReflectPhase.jsx
import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import './ReflectPhase.css';
import Button from '../../components/Button.jsx';
import { getReflectQuestions } from '../../core/questions/questionFactory.js';
import { BADGES } from '../../config/worlds.config.js';
import { sounds } from '../../utils/audio.js';

const TAKEAWAYS = [
  { icon: '📏', text: 'Always check the scale first — each square can stand for 2, 5, 10, or even 100!' },
  { icon: '📊', text: 'A taller bar always means a bigger number — compare bars just by looking at their height.' },
  { icon: '➕', text: 'To find a total or a difference, read each bar\u2019s value first, then add or subtract.' },
  { icon: '📋', text: 'Tables and bar graphs can show the same data — tables for exact numbers, graphs for quick comparisons.' },
];

const CONFIDENCE_OPTIONS = [
  { emoji: '🌟', text: "I'm great at reading and comparing bar graphs!" },
  { emoji: '👍', text: 'I can read them most of the time!' },
  { emoji: '📚', text: "I'm still learning" },
];

function ReflectQuestion({ question, onAnswer, answered }) {
  const [sel, setSel] = useState(null);
  const pick = opt => {
    if (answered) return;
    setSel(opt);
    sounds[opt === question.correctAnswer ? 'correct' : 'wrong']?.();
    setTimeout(() => onAnswer(opt === question.correctAnswer), 280);
  };

  return (
    <div>
      <p className="body-text" style={{ marginBottom: 16, textAlign: 'center' }}>
        {question.questionText}
      </p>
      <div className="options-grid">
        {question.options.map(opt => {
          let cls = 'option-btn';
          if (answered || sel) {
            if (opt === question.correctAnswer) cls += ' correct';
            else if (opt === sel) cls += ' wrong';
            else cls += ' disabled';
          } else if (sel === opt) cls += ' selected';
          return (
            <button key={opt} className={cls} onClick={() => pick(opt)} style={{ textAlign: 'center' }}>
              {typeof opt === 'number' ? opt.toLocaleString() : opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ReflectPhase({ onHome, onRestart }) {
  const [screen, setScreen] = useState('quiz'); // 'quiz' | 'confidence' | 'results'
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [confidence, setConfidence] = useState(null);
  const questions = useMemo(() => getReflectQuestions(5), []);
  const total = questions.length;

  const handleAnswer = ok => {
    const updated = [...answers, ok];
    setAnswers(updated);
    if (qIndex + 1 >= total) {
      setTimeout(() => setScreen('confidence'), 350);
      return;
    }
    setTimeout(() => setQIndex(i => i + 1), 450);
  };

  const handleConfidence = (i) => {
    setConfidence(i);
    sounds.badge?.();
    setTimeout(() => setScreen('results'), 500);
  };

  const correctCount = answers.filter(Boolean).length;
  const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;

  if (screen === 'quiz') {
    const q = questions[qIndex];
    if (!q) return null;
    return (
      <div className="reflect-wrap">
        <div style={{ width: '100%', maxWidth: 560 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <h2 className="subheadline">📓 Reflect Quiz</h2>
            <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9rem' }}>
              {qIndex + 1}/{total}
            </span>
          </div>
          <div className="progress-bar-track" style={{ marginBottom: 14 }}>
            <div className="progress-bar-fill" style={{ width: `${(qIndex / total) * 100}%` }} />
          </div>
          <motion.div
            key={qIndex}
            className="reflect-card glass-card"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.22 }}
          >
            <ReflectQuestion question={q} onAnswer={handleAnswer} answered={answers.length > qIndex} />
          </motion.div>
        </div>
      </div>
    );
  }

  if (screen === 'confidence') {
    return (
      <div className="reflect-wrap">
        <div className="reflect-card glass-card" style={{ width: '100%', maxWidth: 520, textAlign: 'center' }}>
          <h2 className="subheadline" style={{ marginBottom: 10 }}>💭 How do you feel?</h2>
          <p className="body-text" style={{ marginBottom: 16 }}>
            How confident do you feel about reading and comparing bar graphs?
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
            {CONFIDENCE_OPTIONS.map((opt, i) => (
              <button
                key={i}
                className={`option-btn ${confidence === i ? 'selected' : ''}`}
                onClick={() => handleConfidence(i)}
                style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'flex-start', textAlign: 'left', padding: '14px 18px' }}
              >
                <span style={{ fontSize: '1.6rem' }}>{opt.emoji}</span>
                <span style={{ fontWeight: 700 }}>{opt.text}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── Results Screen (Reference Trophy Card Visual Language) ──
  return (
    <div className="reflect-wrap">
      <div className="trophy-card glass-card anim-bounce-in">
        <div className="trophy-icon">🏆</div>
        <h1 className="trophy-title headline">You're a Data Master!</h1>
        <p className="trophy-sub subheadline">
          Grade 4 Data Handling Complete ✅
        </p>

        {/* Stats Pills */}
        <div className="trophy-stats">
          <div className="trophy-stat">
            <span className="stat-value number-display">{correctCount}/{total}</span>
            <span className="stat-label label-text">Quiz Score</span>
          </div>
          <div className="trophy-stat">
            <span className="stat-value number-display">{pct}%</span>
            <span className="stat-label label-text">Accuracy</span>
          </div>
          <div className="trophy-stat">
            <span className="stat-value number-display">{stars} / 3</span>
            <span className="stat-label label-text">Stars ⭐</span>
          </div>
        </div>

        {/* Animated Star Row */}
        <div className="trophy-stars">
          {[0, 1, 2].map(i => (
            <span
              key={i}
              style={{
                fontSize: '2rem',
                opacity: i < stars ? 1 : 0.25,
                animationDelay: `${i * 0.15}s`,
              }}
              className={i < stars ? 'anim-bounce-in' : ''}
            >
              ⭐
            </span>
          ))}
        </div>

        {/* Key Takeaways */}
        <div style={{ width: '100%' }}>
          <h3 className="label-text" style={{ color: 'var(--text-muted)', marginBottom: 8, textAlign: 'center' }}>
            📌 Key Takeaways
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
            {TAKEAWAYS.map((t, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 14px',
                  background: 'rgba(255,255,255,0.05)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  textAlign: 'left',
                }}
              >
                <span style={{ fontSize: '1.3rem' }}>{t.icon}</span>
                <span>{t.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Badges Earned */}
        <div className="trophy-badges">
          <p className="label-text" style={{ color: 'var(--text-muted)', textAlign: 'center' }}>Badges Unlocked</p>
          <div className="badge-list">
            {BADGES.slice(0, 3).map(b => (
              <div key={b.id} className="badge-pill">
                <span>{b.icon} {b.name}</span>
                <span className="badge-desc label-text">{b.desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* CTAs */}
        <div className="trophy-actions">
          <Button variant="primary" className="trophy-cta" onClick={onRestart}>
            🔄 Play Again
          </Button>
          <Button variant="outline" onClick={onHome}>
            🏠 Home
          </Button>
        </div>
      </div>
    </div>
  );
}
