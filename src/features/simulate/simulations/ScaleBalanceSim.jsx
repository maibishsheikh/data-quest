// src/features/simulate/simulations/ScaleBalanceSim.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, Scale, HelpCircle, RotateCcw, Sparkles } from 'lucide-react';
import Button from '../../../components/Button.jsx';
import SimModal from '../../../components/SimModal.jsx';
import FeedbackOverlay from '../../../components/FeedbackOverlay.jsx';
import { sounds } from '../../../utils/audio.js';

const BALANCE_GOALS = [
  {
    id: 1,
    title: 'Perfect Balance 20',
    prompt: 'Add or remove weights until Side A and Side B both equal exactly 20 items (Difference = 0)!',
    check: (a, b) => a === 20 && b === 20,
    getStatusMsg: (a, b) => {
      if (a === 20 && b === 20) return { ok: true, msg: 'Perfect Balance! ⚖️🎉', explanation: 'Both Side A and Side B equal 20 items, so the scale beam is completely balanced!' };
      return { ok: false, msg: 'Not Quite Yet! 💡', explanation: `Target: Set both Side A and Side B to 20. Currently A = ${a}, B = ${b}.` };
    },
  },
  {
    id: 2,
    title: 'Heavy Side Challenge',
    prompt: 'Make Side A exactly 15 items heavier than Side B!',
    check: (a, b) => (a - b) === 15 && b > 0,
    getStatusMsg: (a, b) => {
      const diff = a - b;
      if (diff === 15 && b > 0) return { ok: true, msg: 'Heavy Side Solved! 🌟', explanation: 'Side A has 15 more items than Side B, making the beam tilt down on Side A!' };
      return { ok: false, msg: 'Not Quite Yet! 💡', explanation: `Side A minus Side B should equal 15. Your current difference gap is ${diff}.` };
    },
  },
  {
    id: 3,
    title: 'Balanced at 35',
    prompt: 'Set both Side A and Side B to 35 items to achieve high-capacity balance!',
    check: (a, b) => a === 35 && b === 35,
    getStatusMsg: (a, b) => {
      if (a === 35 && b === 35) return { ok: true, msg: 'High-Capacity Master! 🏆', explanation: 'Both sides equal 35 items! High-capacity balance achieved!' };
      return { ok: false, msg: 'Not Quite Yet! 💡', explanation: `Target: Set Side A = 35 and Side B = 35. Currently A = ${a}, B = ${b}.` };
    },
  },
];

export default function ScaleBalanceSim({ onComplete }) {
  const [valA, setValA] = useState(10);
  const [valB, setValB] = useState(25);
  const [goalIdx, setGoalIdx] = useState(0);
  const [completedGoals, setCompletedGoals] = useState(new Set());
  const [feedback, setFeedback] = useState(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const goal = BALANCE_GOALS[goalIdx];

  const updateVal = (side, delta) => {
    sounds.drop?.();
    if (side === 'A') setValA(prev => Math.max(0, Math.min(50, prev + delta)));
    else setValB(prev => Math.max(0, Math.min(50, prev + delta)));
  };

  const checkAnswer = () => {
    const status = goal.getStatusMsg(valA, valB);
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
    if (completedGoals.size >= BALANCE_GOALS.length) {
      setShowSuccessModal(true);
    } else {
      setGoalIdx(prev => (prev + 1) % BALANCE_GOALS.length);
      sounds.pop?.();
    }
  };

  const resetScale = () => {
    sounds.click?.();
    setFeedback(null);
    setValA(10);
    setValB(25);
  };

  const diff = valB - valA;
  const absDiff = Math.abs(diff);
  const tiltAngle = Math.max(-14, Math.min(14, diff * 0.8));
  const isBalanced = valA === valB && valA > 0;

  return (
    <div className="scale-balance-sim">
      {/* Toolbar */}
      <div className="sim-toolbar">
        <div className="sim-title-group">
          <Scale style={{ color: 'var(--gold)' }} size={22} />
          <h4 className="sim-section-title">Interactive Scale Balance</h4>
        </div>

        <div className="sim-toolbar-actions">
          <button className="sim-icon-btn" onClick={() => setShowInstructions(true)} title="Instructions">
            <HelpCircle size={18} />
          </button>
          <button className="sim-icon-btn" onClick={resetScale} title="Reset">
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
            <Sparkles size={14} /> BALANCE GOAL {goalIdx + 1} OF {BALANCE_GOALS.length}
          </div>
          <h3 className="question-prompt-text">{goal?.prompt}</h3>
        </motion.div>
      </AnimatePresence>

      {/* Animated Balance Mechanism & Twin Bar Canvas */}
      <div className="balance-canvas glass-card">
        {/* Central Pivot */}
        <div className="balance-pivot-container">
          <motion.div
            className={`balance-beam ${isBalanced ? 'balanced-glow' : ''}`}
            animate={{ rotate: tiltAngle }}
            transition={{ type: 'spring', damping: 14 }}
          >
            <div className="balance-pan-hanger left">
              <div className="pan-chain" />
              <div className="pan-tray" style={{ borderColor: '#ff5252' }}>
                <span className="pan-emoji">🍎</span>
                <span className="pan-val" style={{ color: '#ff5252' }}>{valA} kg</span>
              </div>
            </div>

            <div className="balance-pan-hanger right">
              <div className="pan-chain" />
              <div className="pan-tray" style={{ borderColor: '#26c6da' }}>
                <span className="pan-emoji">💎</span>
                <span className="pan-val" style={{ color: '#26c6da' }}>{valB} kg</span>
              </div>
            </div>
          </motion.div>

          <div className="balance-stand">
            <div className="stand-triangle" />
            <div className="stand-base" />
          </div>
        </div>

        {/* Twin Bar Columns */}
        <div className="twin-bar-comparison">
          <div className="twin-col side-a">
            <div className="col-header">
              <span className="col-title" style={{ color: '#ff5252' }}>Side A (Apples)</span>
              <span className="col-val">{valA} units</span>
            </div>
            <div className="twin-bar-track">
              <motion.div
                className="twin-bar-fill"
                style={{ height: `${(valA / 50) * 100}%`, background: 'linear-gradient(180deg, #ff5252, #d32f2f)' }}
                animate={{ height: `${(valA / 50) * 100}%` }}
                transition={{ type: 'spring', damping: 18 }}
              />
            </div>
            <div className="col-btn-row">
              <button className="bar-ctrl-btn remove" onClick={() => updateVal('A', -5)} disabled={valA <= 0}>-5</button>
              <button className="bar-ctrl-btn remove" onClick={() => updateVal('A', -1)} disabled={valA <= 0}>-1</button>
              <button className="bar-ctrl-btn add" onClick={() => updateVal('A', +1)} disabled={valA >= 50}>+1</button>
              <button className="bar-ctrl-btn add" onClick={() => updateVal('A', +5)} disabled={valA >= 50}>+5</button>
            </div>
          </div>

          <div className="diff-indicator-box">
            <span className="diff-title">Difference Gap</span>
            <motion.div className="diff-value" key={absDiff} animate={{ scale: [1, 1.2, 1] }}>
              {absDiff}
            </motion.div>
            <span className="diff-sub">
              {diff === 0 ? '✨ PERFECT BALANCE ✨' : valA > valB ? 'Side A is heavier' : 'Side B is heavier'}
            </span>
          </div>

          <div className="twin-col side-b">
            <div className="col-header">
              <span className="col-title" style={{ color: '#26c6da' }}>Side B (Gems)</span>
              <span className="col-val">{valB} units</span>
            </div>
            <div className="twin-bar-track">
              <motion.div
                className="twin-bar-fill"
                style={{ height: `${(valB / 50) * 100}%`, background: 'linear-gradient(180deg, #26c6da, #0097a7)' }}
                animate={{ height: `${(valB / 50) * 100}%` }}
                transition={{ type: 'spring', damping: 18 }}
              />
            </div>
            <div className="col-btn-row">
              <button className="bar-ctrl-btn remove" onClick={() => updateVal('B', -5)} disabled={valB <= 0}>-5</button>
              <button className="bar-ctrl-btn remove" onClick={() => updateVal('B', -1)} disabled={valB <= 0}>-1</button>
              <button className="bar-ctrl-btn add" onClick={() => updateVal('B', +1)} disabled={valB >= 50}>+1</button>
              <button className="bar-ctrl-btn add" onClick={() => updateVal('B', +5)} disabled={valB >= 50}>+5</button>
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
        onNext={handleNextGoal}
        onRetry={() => setFeedback(null)}
      />

      {/* Instructions Modal */}
      <SimModal
        isOpen={showInstructions}
        onClose={() => setShowInstructions(false)}
        title="Scale Balance Instructions"
        type="instruction"
      >
        <div className="modal-instructions-content">
          <p>Explore mass and bar height differences using the animated balance scale!</p>
          <ul>
            <li>Click <strong>+1</strong>, <strong>+5</strong>, <strong>-1</strong>, <strong>-5</strong> under Side A or Side B to change weights.</li>
            <li>Watch the balance scale beam tilt in real-time as weight differences change.</li>
            <li>Click the <strong>Check Answer 🎯</strong> button at the bottom when ready!</li>
          </ul>
        </div>
      </SimModal>

      {/* Success Modal */}
      <SimModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="Scale Balance Mastered! ⚖️🎉"
        type="achievement"
        actionText="Finish Station 🏆"
        onAction={() => onComplete?.(3)}
      >
        <div style={{ textAlign: 'center', padding: '10px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '8px' }}>⚖️✨</div>
          <p style={{ color: 'var(--gold)', fontWeight: 600 }}>
            Fantastic job! You proved how category differences affect bar heights and scale balance.
          </p>
        </div>
      </SimModal>
    </div>
  );
}
