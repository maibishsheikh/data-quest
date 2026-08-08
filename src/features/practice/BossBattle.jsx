// src/features/practice/BossBattle.jsx
import React, { useState } from 'react';
import QuestionCard from './QuestionCard.jsx';
import FeedbackOverlay from '../../components/FeedbackOverlay.jsx';
import Button from '../../components/Button.jsx';
import { XPPopup } from '../../components/CoinCounter.jsx';
import { XP_REWARDS } from '../../config/worlds.config.js';
import { sounds } from '../../utils/audio.js';
import { bossBattleNarration, bossWinNarration } from '../../utils/narration.js';

export default function BossBattle({ questions, world, worldAccent, onComplete, playNarration }) {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [lives, setLives] = useState(3);
  const [xp, setXp] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [won, setWon] = useState(false);
  const [lost, setLost] = useState(false);
  const [popups, setPopups] = useState([]);

  const boss = world?.boss ?? { name: 'Data Queen', emoji: '👑', reward: 'Data Master Badge 👑' };
  const question = questions[index];
  const isLast = index >= questions.length - 1;

  const handleConfirm = () => {
    if (!selected || confirmed) return;
    const isCorrect = selected === question.correctAnswer;
    setConfirmed(true);
    setShowFeedback(true);
    if (isCorrect) {
      sounds.correct?.();
      const gained = XP_REWARDS.CORRECT;
      setXp((x) => x + gained);
      setCorrect((c) => c + 1);
      setPopups((p) => [...p, { id: Date.now(), amount: gained }]);
      setTimeout(() => setPopups((p) => p.slice(1)), 1400);
    } else {
      sounds.wrong?.();
      setLives((l) => l - 1);
    }
  };

  const handleDismiss = () => {
    setShowFeedback(false);
    const isCorrect = selected === question?.correctAnswer;
    const dead = lives - (isCorrect ? 0 : 1) <= 0;

    if (dead && !isCorrect) {
      setLost(true);
      return;
    }
    if (isLast && isCorrect) {
      sounds.badge?.();
      setWon(true);
      playNarration?.(bossWinNarration());
      onComplete?.({ xp: xp + XP_REWARDS.BOSS_WIN, correct: correct + 1, total: questions.length, boss: true });
      return;
    }
    if (isLast) {
      onComplete?.({ xp, correct, total: questions.length, boss: true });
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setConfirmed(false);
  };

  if (!started) {
    return (
      <div className="boss-banner glass-card" style={{ maxWidth: 540, margin: 'auto', textAlign: 'center', padding: '28px' }}>
        <div style={{ fontSize: '3.5rem', marginBottom: 8 }} className="anim-bounce-in">
          {boss.emoji}
        </div>
        <h2 className="headline" style={{ color: 'var(--gold)', marginBottom: 6 }}>
          {boss.name}
        </h2>
        <p className="body-text" style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
          Answer {questions.length} questions correctly to defeat the boss! You have 3 lives ❤️❤️❤️
        </p>
        <div style={{ background: 'rgba(255,193,7,0.1)', border: '1px solid rgba(255,193,7,0.3)', borderRadius: 'var(--radius-md)', padding: '10px 14px', marginBottom: 20 }}>
          🔑 Remember: <strong style={{ color: 'var(--gold)' }}>Check the scale first, then count the squares!</strong>
        </div>
        <Button variant="primary" size="lg" onClick={() => { playNarration?.(bossBattleNarration()); setStarted(true); }}>
          Begin Boss Battle! 👑
        </Button>
      </div>
    );
  }

  if (won) {
    return (
      <div className="glass-card trophy-card" style={{ maxWidth: 500, margin: 'auto', textAlign: 'center' }}>
        <div className="trophy-icon">🏆</div>
        <h2 className="headline" style={{ color: 'var(--gold)', marginBottom: 6 }}>Boss Defeated!</h2>
        <p className="body-text" style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>
          You earned: {boss.reward}
        </p>
        <p className="subheadline" style={{ color: 'var(--gold)', marginBottom: 20 }}>
          +{XP_REWARDS.BOSS_WIN} Bonus XP! 🎉
        </p>
        <Button variant="primary" onClick={() => onComplete?.({ xp: xp + XP_REWARDS.BOSS_WIN, correct: questions.length, total: questions.length, boss: true })}>
          Claim Reward & Continue 🚀
        </Button>
      </div>
    );
  }

  if (lost) {
    return (
      <div className="glass-card" style={{ maxWidth: 480, margin: 'auto', textAlign: 'center', padding: '28px' }}>
        <div style={{ fontSize: '3.5rem', marginBottom: 8 }}>💔</div>
        <h3 className="subheadline" style={{ color: 'var(--red)', marginBottom: 8 }}>
          Out of lives! Try again!
        </h3>
        <p className="body-text" style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
          You answered {correct} / {questions.length} correctly.
        </p>
        <Button variant="primary" onClick={() => onComplete?.({ xp, correct, total: questions.length, boss: true, lost: true })}>
          Try Again 🔄
        </Button>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div style={{ width: '100%', maxWidth: 680, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, margin: '0 auto' }}>
      {/* HUD pills row */}
      <div className="play-hud-row">
        <div className="hud-pill">{'❤️'.repeat(lives)}{'🖤'.repeat(3 - lives)}</div>
        <div className="hud-pill">⭐ {xp} XP</div>
        <div className="hud-pill">📝 {index + 1}/{questions.length}</div>
      </div>

      {/* Boss health bar */}
      <div className="play-progress-container">
        <div className="play-progress-labels">
          <span style={{ color: 'var(--gold)', fontWeight: 800 }}>{boss.emoji} {boss.name} Health</span>
          <span>{Math.round(((questions.length - correct) / questions.length) * 100)}%</span>
        </div>
        <div className="play-progress-bar-track">
          <div
            className="play-progress-bar-fill"
            style={{
              width: `${((questions.length - correct) / questions.length) * 100}%`,
              background: 'linear-gradient(90deg, #ef5350, #ff7043)',
            }}
          />
        </div>
      </div>

      <div className="play-question-area">
        <QuestionCard
          question={question}
          selected={selected}
          confirmed={confirmed}
          onSelect={setSelected}
          showHint={false}
          worldAccent={worldAccent}
        />
        {!confirmed && (
          <div style={{ textAlign: 'center', padding: '12px 0', flexShrink: 0 }}>
            <Button variant="primary" onClick={handleConfirm} disabled={!selected}>
              Answer! ⚔️
            </Button>
          </div>
        )}
      </div>

      <FeedbackOverlay
        visible={showFeedback}
        correct={selected === question?.correctAnswer}
        message={selected === question?.correctAnswer ? "That's exactly right! Well done! 🎉" : "Not quite! Check the scale, then count the squares carefully."}
        explanation={confirmed ? question?.explanation : null}
        onDismiss={handleDismiss}
        autoAdvanceMs={selected === question?.correctAnswer ? 1800 : undefined}
      />
      <XPPopup popups={popups} />
    </div>
  );
}
