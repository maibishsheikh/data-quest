// src/features/practice/GuidedPractice.jsx
import React, { useState } from 'react';
import QuestionCard from './QuestionCard.jsx';
import FeedbackOverlay from '../../components/FeedbackOverlay.jsx';
import Button from '../../components/Button.jsx';
import { XPPopup } from '../../components/CoinCounter.jsx';
import { XP_REWARDS } from '../../config/worlds.config.js';
import { sounds } from '../../utils/audio.js';

export default function GuidedPractice({ questions, worldAccent, onComplete }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [xp, setXp] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [popups, setPopups] = useState([]);
  const question = questions[index];
  const isLast = index >= questions.length - 1;

  const handleConfirm = () => {
    if (!selected || confirmed) return;
    const ok = selected === question.correctAnswer;
    setConfirmed(true);
    setShowFeedback(true);
    if (ok) {
      sounds.correct?.();
      setXp(x => x + XP_REWARDS.CORRECT);
      setCorrect(c => c + 1);
      setPopups(p => [...p, { id: Date.now(), amount: XP_REWARDS.CORRECT }]);
      setTimeout(() => setPopups(p => p.slice(1)), 1400);
    } else {
      sounds.wrong?.();
    }
  };

  const handleDismiss = () => {
    setShowFeedback(false);
    if (isLast) {
      onComplete?.({ xp, correct, total: questions.length });
      return;
    }
    setIndex(i => i + 1);
    setSelected(null);
    setConfirmed(false);
  };

  if (!question) return null;

  return (
    <div style={{ width: '100%', maxWidth: 680, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, margin: '0 auto' }}>
      {/* HUD row */}
      <div className="play-hud-row">
        <div className="hud-pill">📝 Question {index + 1}/{questions.length}</div>
        <div className="hud-pill">⭐ {xp} XP</div>
        <div className="hud-pill">✅ {correct} Correct</div>
      </div>

      {/* Labeled Progress bar */}
      <div className="play-progress-container">
        <div className="play-progress-labels">
          <span>Progress</span>
          <span>{Math.round((index / questions.length) * 100)}%</span>
        </div>
        <div className="play-progress-bar-track">
          <div className="play-progress-bar-fill" style={{ width: `${(index / questions.length) * 100}%` }} />
        </div>
      </div>

      {/* Question Card Area */}
      <div className="play-question-area">
        <QuestionCard
          question={question}
          selected={selected}
          confirmed={confirmed}
          onSelect={setSelected}
          showHint
          worldAccent={worldAccent}
        />
        {!confirmed && (
          <div style={{ textAlign: 'center', padding: '12px 0', flexShrink: 0 }}>
            <Button variant="primary" onClick={handleConfirm} disabled={!selected}>
              Check Answer ✓
            </Button>
          </div>
        )}
      </div>

      <FeedbackOverlay
        visible={showFeedback}
        correct={selected === question?.correctAnswer}
        message={selected === question?.correctAnswer ? "Excellent! You've got it! 🎉" : "Not quite — good try! 🤔"}
        explanation={confirmed ? question?.explanation : null}
        onDismiss={handleDismiss}
        autoAdvanceMs={selected === question?.correctAnswer ? 1800 : undefined}
      />
      <XPPopup popups={popups} />
    </div>
  );
}
