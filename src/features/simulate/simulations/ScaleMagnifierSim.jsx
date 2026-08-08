// src/features/simulate/simulations/ScaleMagnifierSim.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, HelpCircle, RotateCcw, Eye, Sparkles } from 'lucide-react';
import Button from '../../../components/Button.jsx';
import SimModal from '../../../components/SimModal.jsx';
import FeedbackOverlay from '../../../components/FeedbackOverlay.jsx';
import { sounds } from '../../../utils/audio.js';

const DATA_ITEMS = [
  { key: 'star', label: 'Stars', icon: '⭐', value: 35, color: '#ffd54f' },
  { key: 'rocket', label: 'Rockets', icon: '🚀', value: 20, color: '#ff7043' },
  { key: 'planet', label: 'Planets', icon: '🪐', value: 45, color: '#ab47bc' },
  { key: 'comet', label: 'Comets', icon: '☄️', value: 15, color: '#26c6da' },
];

const SCAN_TASKS = [
  {
    id: 1,
    title: 'Find the Rocket Height',
    prompt: 'Drag or click the scanner reticle to 20 to align with the top of the Rockets bar!',
    targetVal: 20,
    check: (scanY) => Math.abs(scanY - 20) <= 1.5,
    getStatusMsg: (scanY) => {
      if (Math.abs(scanY - 20) <= 1.5) return { ok: true, msg: 'Perfect Scan! 🔍🎉', explanation: 'The scanner laser line aligns exactly with Rockets at 20!' };
      return { ok: false, msg: 'Not Quite Yet! 💡', explanation: `Current Scanner Y = ${scanY}. Drag the ruler slider closer to 20!` };
    },
  },
  {
    id: 2,
    title: 'Midpoint Inspector',
    prompt: 'Drag the scanner reticle to 27.5 — the midpoint between Rockets (20) and Stars (35)!',
    targetVal: 27.5,
    check: (scanY) => Math.abs(scanY - 27.5) <= 1.5,
    getStatusMsg: (scanY) => {
      if (Math.abs(scanY - 27.5) <= 1.5) return { ok: true, msg: 'Midpoint Found! 🌟', explanation: 'The scanner line lands right on the midpoint 27.5!' };
      return { ok: false, msg: 'Not Quite Yet! 💡', explanation: `Current Scanner Y = ${scanY}. Move the slider to 27.5!` };
    },
  },
  {
    id: 3,
    title: 'Peak Inspector',
    prompt: 'Drag the scanner reticle to 45 — the top of the tallest bar (Planets @ 45)!',
    targetVal: 45,
    check: (scanY) => Math.abs(scanY - 45) <= 1.5,
    getStatusMsg: (scanY) => {
      if (Math.abs(scanY - 45) <= 1.5) return { ok: true, msg: 'Peak Inspector Master! 🏆', explanation: 'The reticle aligns perfectly with Planets at peak height 45!' };
      return { ok: false, msg: 'Not Quite Yet! 💡', explanation: `Current Scanner Y = ${scanY}. Drag up to 45!` };
    },
  },
];

export default function ScaleMagnifierSim({ onComplete }) {
  const [scanValue, setScanValue] = useState(25);
  const [taskIdx, setTaskIdx] = useState(0);
  const [completedTasks, setCompletedTasks] = useState(new Set());
  const [feedback, setFeedback] = useState(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const task = SCAN_TASKS[taskIdx];

  const handleScanChange = (val) => {
    sounds.pop?.();
    setScanValue(val);
  };

  const checkAnswer = () => {
    const status = task.getStatusMsg(scanValue);
    if (status.ok) {
      const nextCompleted = new Set(completedTasks).add(task.id);
      setCompletedTasks(nextCompleted);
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

  const handleNextTask = () => {
    setFeedback(null);
    if (completedTasks.size >= SCAN_TASKS.length) {
      setShowSuccessModal(true);
    } else {
      setTaskIdx(prev => (prev + 1) % SCAN_TASKS.length);
      sounds.pop?.();
    }
  };

  const resetScanner = () => {
    sounds.click?.();
    setFeedback(null);
    setScanValue(25);
  };

  const closestItem = [...DATA_ITEMS].sort((a, b) => Math.abs(a.value - scanValue) - Math.abs(b.value - scanValue))[0];
  const itemsAbove = DATA_ITEMS.filter(i => i.value >= scanValue);

  return (
    <div className="scale-magnifier-sim">
      {/* Header */}
      <div className="sim-toolbar">
        <div className="sim-title-group">
          <Search style={{ color: 'var(--gold)' }} size={22} />
          <h4 className="sim-section-title">Scale Inspector</h4>
        </div>

        <div className="sim-toolbar-actions">
          <button className="sim-icon-btn" onClick={() => setShowInstructions(true)} title="Instructions">
            <HelpCircle size={18} />
          </button>
          <button className="sim-icon-btn" onClick={resetScanner} title="Reset">
            <RotateCcw size={18} />
          </button>
        </div>
      </div>

      {/* UNMISSABLE Animated Question Header Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={taskIdx}
          className="active-question-card"
          initial={{ opacity: 0, y: -15, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 15, scale: 0.96 }}
          transition={{ type: 'spring', damping: 20, stiffness: 250 }}
        >
          <div className="question-number-badge">
            <Sparkles size={14} /> SCAN TASK {taskIdx + 1} OF {SCAN_TASKS.length}
          </div>
          <h3 className="question-prompt-text">{task?.prompt}</h3>
        </motion.div>
      </AnimatePresence>

      {/* Interactive Magnifier Canvas */}
      <div className="magnifier-canvas glass-card">
        {/* Laser Line */}
        <div
          className="scan-laser-line"
          style={{ bottom: `${(scanValue / 50) * 100}%` }}
        >
          <div className="laser-badge">
            <Eye size={14} /> Scan Line: {scanValue}
          </div>
          <div className="laser-beam" />
        </div>

        {/* Chart View */}
        <div className="magnifier-chart-area">
          <div className="scanner-ruler-track">
            {[50, 40, 30, 20, 10, 0].map(tick => (
              <div
                key={tick}
                className="ruler-tick-mark"
                onClick={() => handleScanChange(tick)}
              >
                <span>{tick}</span>
              </div>
            ))}
            <input
              type="range"
              min="0"
              max="50"
              step="0.5"
              value={scanValue}
              onChange={(e) => handleScanChange(parseFloat(e.target.value))}
              className="ruler-range-input"
            />
          </div>

          <div className="chart-bars-wrapper">
            {DATA_ITEMS.map(item => {
              const isIntersected = Math.abs(item.value - scanValue) <= 2;

              return (
                <div key={item.key} className="chart-column">
                  <div className="bar-value-tag" style={{ color: item.color }}>
                    {item.value}
                  </div>

                  <div className="bar-track">
                    <motion.div
                      className={`bar-fill ${isIntersected ? 'laser-highlight' : ''}`}
                      style={{
                        height: `${(item.value / 50) * 100}%`,
                        background: `linear-gradient(180deg, ${item.color}, ${item.color}bb)`,
                        boxShadow: isIntersected ? `0 0 25px ${item.color}` : `0 0 10px ${item.color}44`,
                      }}
                    />
                  </div>

                  <div className="bar-x-label">
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Magnifier Zoom Window */}
        <div className="magnifier-zoom-window">
          <div className="zoom-title">
            <Search size={16} /> Magnified Lens View (Y = {scanValue})
          </div>
          <div className="zoom-display">
            <div className="zoom-line-indicator" />
            <div className="zoom-readout">
              <span className="readout-main">Closest: {closestItem.icon} {closestItem.label} ({closestItem.value})</span>
              <span className="readout-sub">Bars reaching line: {itemsAbove.length} of 4</span>
            </div>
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
        onNext={handleNextTask}
        onRetry={() => setFeedback(null)}
      />

      {/* Instructions Modal */}
      <SimModal
        isOpen={showInstructions}
        onClose={() => setShowInstructions(false)}
        title="Scale Inspector Instructions"
        type="instruction"
      >
        <div className="modal-instructions-content">
          <p>Inspect graph axes and grid sub-divisions using the scanner reticle!</p>
          <ul>
            <li>Drag the ruler slider or click numbers on the vertical axis to move the laser scanner line.</li>
            <li>Align the scanner line with the target number stated in the goal banner.</li>
            <li>Click <strong>Check Answer 🎯</strong> at the bottom when ready!</li>
          </ul>
        </div>
      </SimModal>

      {/* Success Modal */}
      <SimModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="Scale Inspector Mastered! 🔍🎉"
        type="achievement"
        actionText="Finish Station 🏆"
        onAction={() => onComplete?.(3)}
      >
        <div style={{ textAlign: 'center', padding: '10px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '8px' }}>🔍⭐</div>
          <p style={{ color: 'var(--gold)', fontWeight: 600 }}>
            Awesome! You can precisely read bar graph scales and inspect values with 100% accuracy.
          </p>
        </div>
      </SimModal>
    </div>
  );
}
