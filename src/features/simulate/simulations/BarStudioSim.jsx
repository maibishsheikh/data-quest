// src/features/simulate/simulations/BarStudioSim.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, RotateCcw, HelpCircle, Sliders, Sparkles } from 'lucide-react';
import Button from '../../../components/Button.jsx';
import SimModal from '../../../components/SimModal.jsx';
import FeedbackOverlay from '../../../components/FeedbackOverlay.jsx';
import { sounds } from '../../../utils/audio.js';

const THEMES = [
  {
    id: 'fruit',
    name: 'Fruit Stall',
    emoji: '🍎',
    items: [
      { key: 'apples', label: 'Apples', icon: '🍎', color: '#ff5252' },
      { key: 'bananas', label: 'Bananas', icon: '🍌', color: '#ffd740' },
      { key: 'oranges', label: 'Oranges', icon: '🍊', color: '#ff9800' },
      { key: 'grapes', label: 'Grapes', icon: '🍇', color: '#ab47bc' },
    ],
  },
  {
    id: 'sports',
    name: 'Sports Day',
    emoji: '⚽',
    items: [
      { key: 'running', label: 'Running', icon: '🏃', color: '#42a5f5' },
      { key: 'football', label: 'Football', icon: '⚽', color: '#66bb6a' },
      { key: 'swimming', label: 'Swimming', icon: '🏊', color: '#26c6da' },
      { key: 'basketball', label: 'Basketball', icon: '🏀', color: '#ff7043' },
    ],
  },
  {
    id: 'pets',
    name: 'Pet Show',
    emoji: '🐾',
    items: [
      { key: 'dogs', label: 'Dogs', icon: '🐶', color: '#ffb74d' },
      { key: 'cats', label: 'Cats', icon: '🐱', color: '#ec407a' },
      { key: 'rabbits', label: 'Rabbits', icon: '🐰', color: '#ce93d8' },
      { key: 'birds', label: 'Birds', icon: '🦜', color: '#26a69a' },
    ],
  },
];

const SCALES = [1, 2, 5, 10];

const GRADE4_GOALS = [
  {
    id: 1,
    title: 'Build First Bar',
    prompt: 'Click + under the 1st item (Apples / Running / Dogs) until its bar reaches exactly 10 items!',
    check: (values, scale, theme) => (values[theme.items[0].key] || 0) === 10,
    getStatusMsg: (values, scale, theme) => {
      const val = values[theme.items[0].key] || 0;
      if (val === 10) return { ok: true, msg: 'Excellent! The bar reaches 10 items! 🎉', explanation: `Great job! You added items until the first bar hit 10.` };
      if (val < 10) return { ok: false, msg: 'Not Quite Yet! 💡', explanation: `The bar is currently at ${val}. Click + to add ${10 - val} more items until it hits 10!` };
      return { ok: false, msg: 'Not Quite Yet! 💡', explanation: `The bar is currently at ${val}. Click - to reduce items down to 10!` };
    },
  },
  {
    id: 2,
    title: 'Change Scale Step',
    prompt: 'Select Scale 5 (1 block = 5 items) and set the 2nd item (Bananas / Football / Cats) to 15 items (3 blocks)!',
    check: (values, scale, theme) => scale === 5 && (values[theme.items[1].key] || 0) === 15,
    getStatusMsg: (values, scale, theme) => {
      const val = values[theme.items[1].key] || 0;
      if (scale !== 5) return { ok: false, msg: 'Check Scale Step! 💡', explanation: 'Step 1: Click the "1 block = 5 items" button at the top first!' };
      if (val === 15) return { ok: true, msg: 'Brilliant! Scale 5 Set! 🌟', explanation: 'Scale is set to 5 and 15 items equals exactly 3 grid blocks (15 ÷ 5 = 3)!' };
      if (val < 15) return { ok: false, msg: 'Not Quite Yet! 💡', explanation: `2nd item is at ${val}. Add more until it reaches 15 items!` };
      return { ok: false, msg: 'Not Quite Yet! 💡', explanation: `2nd item is at ${val}. Click - to bring it down to 15 items!` };
    },
  },
  {
    id: 3,
    title: 'Combined Total 25',
    prompt: 'Make the 1st item (10) and 2nd item (15) add up to 25 items altogether!',
    check: (values, scale, theme) => {
      const v1 = values[theme.items[0].key] || 0;
      const v2 = values[theme.items[1].key] || 0;
      return v1 === 10 && v2 === 15 && (v1 + v2) === 25;
    },
    getStatusMsg: (values, scale, theme) => {
      const v1 = values[theme.items[0].key] || 0;
      const v2 = values[theme.items[1].key] || 0;
      const sum = v1 + v2;
      if (v1 === 10 && v2 === 15) return { ok: true, msg: 'Fantastic Addition! 🏆', explanation: '10 + 15 = 25 total items across both categories!' };
      return { ok: false, msg: 'Not Quite Yet! 💡', explanation: `Current sum: ${v1} + ${v2} = ${sum}. Set 1st item = 10 and 2nd item = 15!` };
    },
  },
];

export default function BarStudioSim({ onComplete }) {
  const [activeThemeIdx, setActiveThemeIdx] = useState(0);
  const [scale, setScale] = useState(2);
  const [values, setValues] = useState({
    apples: 6, bananas: 10, oranges: 4, grapes: 8,
    running: 6, football: 10, swimming: 4, basketball: 8,
    dogs: 6, cats: 10, rabbits: 4, birds: 8,
  });
  const [goalIdx, setGoalIdx] = useState(0);
  const [completedGoals, setCompletedGoals] = useState(new Set());
  const [feedback, setFeedback] = useState(null); // { visible, correct, message, explanation }
  const [showInstructions, setShowInstructions] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const theme = THEMES[activeThemeIdx];
  const goal = GRADE4_GOALS[goalIdx];

  const updateValue = (key, delta) => {
    sounds.pop?.();
    setValues(prev => ({
      ...prev,
      [key]: Math.max(0, Math.min(50, (prev[key] || 0) + delta)),
    }));
  };

  const handleScaleChange = (s) => {
    sounds.scaleChange?.();
    setScale(s);
  };

  const checkAnswer = () => {
    const status = goal.getStatusMsg(values, scale, theme);
    if (status.ok) {
      const nextCompleted = new Set(completedGoals).add(goal.id);
      setCompletedGoals(nextCompleted);
      setFeedback({
        visible: true,
        correct: true,
        message: status.msg,
        explanation: status.explanation,
      });
    } else {
      setFeedback({
        visible: true,
        correct: false,
        message: status.msg,
        explanation: status.explanation,
      });
    }
  };

  const handleNextGoal = () => {
    setFeedback(null);
    if (completedGoals.size >= GRADE4_GOALS.length) {
      setShowSuccessModal(true);
    } else {
      setGoalIdx(prev => (prev + 1) % GRADE4_GOALS.length);
      sounds.pop?.();
    }
  };

  const resetValues = () => {
    sounds.click?.();
    setFeedback(null);
    setValues({
      apples: 6, bananas: 10, oranges: 4, grapes: 8,
      running: 6, football: 10, swimming: 4, basketball: 8,
      dogs: 6, cats: 10, rabbits: 4, birds: 8,
    });
  };

  // Analytics
  const itemValues = theme.items.map(item => ({ ...item, val: values[item.key] || 0 }));
  const totalItems = itemValues.reduce((a, b) => a + b.val, 0);
  const sorted = [...itemValues].sort((a, b) => b.val - a.val);
  const highest = sorted[0];
  const lowest = sorted[sorted.length - 1];

  const maxVal = Math.max(30, Math.ceil((Math.max(...itemValues.map(i => i.val), 20) + scale) / (scale * 2)) * (scale * 2));
  const gridTicks = [];
  for (let i = maxVal; i >= 0; i -= scale) {
    gridTicks.push(i);
  }

  return (
    <div className="bar-studio-sim">
      {/* Top Toolbar */}
      <div className="sim-toolbar">
        <div className="sim-theme-picker">
          {THEMES.map((t, idx) => (
            <button
              key={t.id}
              className={`sim-theme-btn ${activeThemeIdx === idx ? 'active' : ''}`}
              onClick={() => { sounds.click?.(); setActiveThemeIdx(idx); }}
            >
              <span>{t.emoji}</span> {t.name}
            </button>
          ))}
        </div>

        <div className="sim-toolbar-actions">
          <button className="sim-icon-btn" onClick={() => setShowInstructions(true)} title="Instructions">
            <HelpCircle size={18} />
          </button>
          <button className="sim-icon-btn" onClick={resetValues} title="Reset">
            <RotateCcw size={18} />
          </button>
        </div>
      </div>

      {/* UNMISSABLE Animated Question Header Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={goalIdx}
          className="active-question-card"
          initial={{ opacity: 0, y: -15, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 15, scale: 0.96 }}
          transition={{ type: 'spring', damping: 20, stiffness: 250 }}
        >
          <div className="question-number-badge">
            <Sparkles size={14} /> QUESTION {goalIdx + 1} OF {GRADE4_GOALS.length}
          </div>
          <h3 className="question-prompt-text">{goal?.prompt}</h3>
        </motion.div>
      </AnimatePresence>

      {/* Scale Step Selector */}
      <div className="scale-selector-card">
        <div className="scale-selector-label">
          <Sliders size={18} style={{ color: 'var(--gold)' }} />
          <span>Scale Step Unit:</span>
        </div>
        <div className="scale-pill-group">
          {SCALES.map(s => (
            <button
              key={s}
              className={`scale-pill-btn ${scale === s ? 'active' : ''}`}
              onClick={() => handleScaleChange(s)}
            >
              1 block = {s} {s === 1 ? 'item' : 'items'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Interactive Bar Canvas */}
      <div className="bar-studio-canvas glass-card">
        <div className="bar-chart-container">
          <div className="chart-y-axis">
            {gridTicks.map((tick) => (
              <div key={tick} className="chart-y-tick">
                <span className="tick-label">{tick}</span>
                <div className="tick-line" />
              </div>
            ))}
          </div>

          <div className="chart-bars-wrapper">
            {itemValues.map((item) => {
              const blocks = (item.val / scale).toFixed(1);
              const heightPercent = Math.min(100, (item.val / maxVal) * 100);

              return (
                <div key={item.key} className="chart-column">
                  <motion.div
                    className="bar-value-tag"
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{ duration: 0.2 }}
                    key={item.val}
                  >
                    <span className="val-number" style={{ color: item.color }}>{item.val}</span>
                    <span className="val-blocks">({blocks} {blocks === '1.0' ? 'blk' : 'blks'})</span>
                  </motion.div>

                  <div className="bar-track">
                    <motion.div
                      className="bar-fill"
                      style={{
                        height: `${heightPercent}%`,
                        background: `linear-gradient(180deg, ${item.color}, ${item.color}bb)`,
                        boxShadow: `0 0 15px ${item.color}55`,
                      }}
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPercent}%` }}
                      transition={{ type: 'spring', damping: 18 }}
                    >
                      <div className="bar-block-pattern" />
                    </motion.div>
                  </div>

                  <div className="bar-x-label">
                    <span className="item-icon">{item.icon}</span>
                    <span className="item-name">{item.label}</span>
                  </div>

                  <div className="bar-controls">
                    <button
                      className="bar-ctrl-btn remove"
                      onClick={() => updateValue(item.key, -scale)}
                      disabled={item.val <= 0}
                      aria-label={`Decrease ${item.label}`}
                    >
                      <Minus size={14} />
                    </button>
                    <button
                      className="bar-ctrl-btn add"
                      onClick={() => updateValue(item.key, scale)}
                      disabled={item.val >= 50}
                      aria-label={`Increase ${item.label}`}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Analytics Grid */}
      <div className="sim-analytics-grid">
        <div className="analytics-card">
          <span className="analytics-icon">📊</span>
          <div className="analytics-data">
            <span className="analytics-value">{totalItems}</span>
            <span className="analytics-label">Total Items</span>
          </div>
        </div>

        <div className="analytics-card">
          <span className="analytics-icon">🥇</span>
          <div className="analytics-data">
            <span className="analytics-value" style={{ color: highest.color }}>{highest.label} ({highest.val})</span>
            <span className="analytics-label">Highest Category</span>
          </div>
        </div>

        <div className="analytics-card">
          <span className="analytics-icon">⚖️</span>
          <div className="analytics-data">
            <span className="analytics-value">{highest.val - lowest.val}</span>
            <span className="analytics-label">Difference (Max - Min)</span>
          </div>
        </div>
      </div>

      {/* PROMINENT BOTTOM CHECK ANSWER BUTTON */}
      <div className="check-answer-bottom-container">
        <Button
          variant="primary"
          size="lg"
          className="check-answer-bottom-btn"
          onClick={checkAnswer}
        >
          Check Answer 🎯
        </Button>
      </div>

      {/* Reference-Style Fullscreen Feedback Modal Overlay */}
      <FeedbackOverlay
        visible={!!feedback?.visible}
        correct={feedback?.correct}
        message={feedback?.message}
        explanation={feedback?.explanation}
        xpReward={20}
        onNext={handleNextGoal}
        onRetry={() => setFeedback(null)}
      />

      {/* Instructions Modal */}
      <SimModal
        isOpen={showInstructions}
        onClose={() => setShowInstructions(false)}
        title="Bar Studio Instructions (Grade 4)"
        type="instruction"
      >
        <div className="modal-instructions-content">
          <p>Welcome to <strong>Bar Studio</strong>!</p>
          <ul>
            <li><strong>Read the Question:</strong> Check the top question card for your target goal.</li>
            <li><strong>Add / Remove Items:</strong> Click <strong>+</strong> and <strong>-</strong> under each bar to adjust heights.</li>
            <li><strong>Check Answer:</strong> Click the large <strong>Check Answer 🎯</strong> button at the bottom when ready!</li>
          </ul>
        </div>
      </SimModal>

      {/* Success Modal */}
      <SimModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="All Grade 4 Goals Completed! 🎉"
        type="achievement"
        actionText="Finish Station 🏆"
        onAction={() => onComplete?.(3)}
      >
        <div style={{ textAlign: 'center', padding: '10px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '8px' }}>🌟🌟🌟</div>
          <p style={{ color: 'var(--gold)', fontWeight: 600, fontSize: '1.1rem' }}>
            Excellent work! You mastered Grade 4 bar chart building and scale steps!
          </p>
        </div>
      </SimModal>
    </div>
  );
}
