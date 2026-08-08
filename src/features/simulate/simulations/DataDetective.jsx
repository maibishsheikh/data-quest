// src/features/simulate/simulations/DataDetective.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../../components/Button.jsx';
import BarChartDiagram from '../../../components/BarChartDiagram.jsx';
import { sounds } from '../../../utils/audio.js';
import { genDataSet, shuffleArray } from '../../../core/questions/questionBank.js';

const ROUNDS = 3;
const FOCUSES = ['highest', 'difference', 'total'];

function buildRound(focus) {
  const ds = genDataSet(1, 0); // thematic kid-friendly numbers
  if (focus === 'highest') {
    const sorted = [...ds.data].sort((a, b) => b.value - a.value);
    const top = sorted[0];
    const clues = [
      { prompt: 'First, check the scale — what does each square stand for?', reveal: `Each square stands for ${ds.scale}.` },
      { prompt: 'Now scan every bar and compare where each one reaches on the scale.', reveal: 'No two bars are exactly the same height — one of them stands taller than all the rest.' },
      { prompt: 'Count the squares carefully to be sure, rather than just guessing by eye.', reveal: 'A bar can look tall at a glance but still not be the tallest — always count to check.' },
    ];
    const distractors = shuffleArray(ds.data.filter((d) => d.label !== top.label)).slice(0, 2).map((d) => d.label);
    return {
      ds, clues, focus,
      questionText: `Based on the clues, which had the most ${ds.unit}?`,
      options: shuffleArray([top.label, ...distractors]),
      correctAnswer: top.label,
      explanation: `${top.label} reached the highest point on the scale, at ${top.value}.`,
    };
  }
  if (focus === 'difference') {
    const [a, b] = shuffleArray(ds.data).slice(0, 2);
    const bigger = a.value >= b.value ? a : b;
    const smaller = a.value >= b.value ? b : a;
    const diff = bigger.value - smaller.value;
    const clues = [
      { prompt: 'First, find the two bars you need to compare.', reveal: `We're comparing ${bigger.label} and ${smaller.label}.` },
      { prompt: 'Read the value of each bar using the scale.', reveal: `${bigger.label} = ${bigger.value}, ${smaller.label} = ${smaller.value}.` },
      { prompt: 'Now subtract the smaller value from the bigger value.', reveal: 'Count the squares between the tops of the two bars — that gap is your answer.' },
    ];
    const distractors = shuffleArray([diff + ds.scale, Math.max(1, diff - ds.scale), bigger.value]).slice(0, 3);
    return {
      ds, clues, focus,
      questionText: `Based on the clues, how many more ${bigger.label} than ${smaller.label} are there?`,
      options: shuffleArray([diff, ...new Set(distractors.filter((d) => d !== diff))].slice(0, 4)),
      correctAnswer: diff,
      explanation: `${bigger.value} \u2212 ${smaller.value} = ${diff}.`,
    };
  }
  // total
  const [a, b] = shuffleArray(ds.data).slice(0, 2);
  const sum = a.value + b.value;
  const clues = [
    { prompt: `First, find the value of ${a.label}.`, reveal: `${a.label} = ${a.value}.` },
    { prompt: `Now find the value of ${b.label}.`, reveal: `${b.label} = ${b.value}.` },
    { prompt: 'Add the two values together to find the total.', reveal: 'Combine both amounts — that combined total is your answer.' },
  ];
  const distractors = shuffleArray([sum + ds.scale, Math.max(1, sum - ds.scale), a.value + a.value]).slice(0, 3);
  return {
    ds, clues, focus,
    questionText: `Based on the clues, how many ${a.label} and ${b.label} are there altogether?`,
    options: shuffleArray([sum, ...new Set(distractors.filter((d) => d !== sum))].slice(0, 4)),
    correctAnswer: sum,
    explanation: `${a.value} + ${b.value} = ${sum}.`,
  };
}

function genRound(roundIdx) {
  return buildRound(FOCUSES[roundIdx % FOCUSES.length]);
}

export default function DataDetective({ onComplete }) {
  const [round, setRound]         = useState(0);
  const [setup, setSetup]         = useState(null);
  const [revealed, setRevealed]   = useState(0);
  const [selected, setSelected]   = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [score, setScore]         = useState(0);

  const startNewRound = (idx) => {
    setSetup(genRound(idx));
    setRevealed(0);
    setSelected(null);
    setConfirmed(false);
  };

  useEffect(() => { startNewRound(0); }, []);
  if (!setup) return null;

  const { ds, clues, questionText, options, correctAnswer, explanation } = setup;
  const allRevealed = revealed >= clues.length;
  const isCorrect = selected === correctAnswer;

  const revealNext = () => { if (revealed < clues.length) { sounds.click(); setRevealed(revealed + 1); } };
  const revealAll = () => { sounds.click(); setRevealed(clues.length); };

  const handleConfirm = () => {
    if (selected === null || confirmed) return;
    setConfirmed(true);
    if (isCorrect) { sounds.correct(); setScore((s) => s + 1); } else { sounds.wrong(); }
  };

  const handleNext = () => {
    const next = round + 1;
    if (next >= ROUNDS) { onComplete?.(score); return; }
    setRound(next);
    startNewRound(next);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', gap: 10 }}>
      {/* Header Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
        <span>Round {round + 1} of {ROUNDS}</span>
        <span style={{
          background: 'rgba(124,92,191,0.14)', border: '1px solid rgba(124,92,191,0.3)',
          borderRadius: 'var(--radius-pill)', padding: '4px 14px',
          color: 'var(--gold)',
        }}>
          {allRevealed ? '✅ All clues gathered! Make your call.' : `Case: "${ds.context}"`}
        </span>
        <span>Score: {score} / {round}</span>
      </div>

      {/* Spacious 2-Column Main Area */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(280px, 1fr) minmax(320px, 1.2fr)',
        gap: 16,
        alignItems: 'center',
      }}>
        {/* Left Col: Bar Chart Diagram */}
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', padding: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <BarChartDiagram data={ds.data} scale={ds.scale} />
        </div>

        {/* Right Col: Clues Case File & Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{
            background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-md)',
            padding: '12px 16px', minHeight: 90, border: '1px solid rgba(255,255,255,0.08)',
          }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)',
              fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 6 }}>
              🔍 Case Clues ({revealed}/{clues.length})
            </div>
            <AnimatePresence>
              {clues.slice(0, revealed).map((c, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
                  style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem', padding: '4px 0', lineHeight: 1.4 }}>
                  {c.prompt} <strong style={{ color: 'var(--gold)' }}>{c.reveal}</strong>
                </motion.div>
              ))}
            </AnimatePresence>
            {revealed === 0 && (
              <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>
                No clues gathered yet — tap below to investigate the chart!
              </div>
            )}
          </div>

          {!allRevealed && (
            <div style={{ display: 'flex', gap: 10 }}>
              <Button variant="primary" size="md" onClick={revealNext} style={{ flex: 1 }}>
                Reveal Next Clue 🔎
              </Button>
              <Button variant="outline" size="md" onClick={revealAll} style={{ flex: 1 }}>
                Reveal All Clues →
              </Button>
            </div>
          )}

          {allRevealed && !confirmed && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <p style={{ textAlign: 'center', fontFamily: 'var(--font-display)',
                fontWeight: 800, fontSize: '0.95rem', margin: 0, color: 'var(--gold)' }}>
                {questionText}
              </p>
              <div className="options-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {options.map((opt) => (
                  <button
                    key={opt}
                    className={`option-btn${selected === opt ? ' selected' : ''}`}
                    onClick={() => setSelected(opt)}
                    style={{ minHeight: 40, fontSize: '0.92rem' }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <Button variant="primary" size="md" onClick={handleConfirm} disabled={selected === null} style={{ width: '100%' }}>
                Confirm Answer ✓
              </Button>
            </div>
          )}

          {confirmed && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{
                padding: '10px 14px', borderRadius: 'var(--radius-md)',
                background: isCorrect ? 'rgba(0,230,118,0.12)' : 'rgba(255,82,82,0.12)',
                border: `1.5px solid ${isCorrect ? 'rgba(0,230,118,0.4)' : 'rgba(255,82,82,0.4)'}`,
                fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9rem', textAlign: 'center',
              }}>
                {isCorrect ? `🎉 Case closed — the answer is ${correctAnswer}!` : `❌ Not quite! The correct answer is ${correctAnswer}.`}
              </div>
              {explanation && (
                <div style={{
                  padding: '8px 14px', borderRadius: 'var(--radius-md)',
                  background: 'rgba(255,255,255,0.05)', fontSize: '0.84rem',
                  color: 'rgba(255,255,255,0.8)', textAlign: 'center',
                }}>
                  💡 {explanation}
                </div>
              )}
              <Button variant="primary" size="md" onClick={handleNext} style={{ width: '100%' }}>
                {round + 1 >= ROUNDS ? 'Finish Station ⭐' : 'Next Round →'}
              </Button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
