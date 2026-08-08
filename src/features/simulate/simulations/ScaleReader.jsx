// src/features/simulate/simulations/ScaleReader.jsx
//
// Learning goal: internalise the exact procedure for reading a bar graph
// value — check the scale, count the squares, then multiply.
//
// This is a single-screen, continuous SIMULATION — not a quiz. The scale
// is always visible on the axis. The student grabs the target bar's handle
// (drag, tap-to-jump, or arrow keys) and pulls it up to the height they
// believe is correct; a live "squares × scale = value" readout tracks the
// handle in real time. Releasing the handle IS the answer — there is no
// separate "Check" click. Wrong attempts snap right back into an editable
// state so the student can immediately try again.
//
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../../components/Button.jsx';
import { sounds } from '../../../utils/audio.js';
import { genDataSet, pick } from '../../../core/questions/questionBank.js';

const ROUNDS = 3;
const SUCCESS_MESSAGES = ['Excellent! 🎉', 'Great Job! 🌟', 'Fantastic Work! 🚀', 'Awesome Dragging! ⭐'];
const CONFETTI_COLORS = ['#ffc107', '#00e676', '#4A90D9', '#FF8A50', '#7c5cbf', '#ff5252'];

function vibrate(pattern) {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(pattern);
  } catch { /* haptics unsupported — ignore */ }
}

function genRound() {
  const ds = genDataSet(1); // kid-friendly numbers for Simulate
  const target = pick(ds.data);
  const correctSquares = Math.round(target.value / ds.scale);
  const maxValue = Math.max(...ds.data.map((d) => d.value), ds.scale);
  const steps = Math.ceil(maxValue / ds.scale) + 1; // total draggable range, in squares
  return { ds, target, correctSquares, steps };
}

// ── Tiny confetti burst — pure CSS/framer-motion, no external deps ──
function ConfettiBurst({ burstKey }) {
  if (!burstKey) return null;
  const pieces = Array.from({ length: 16 }, (_, i) => i);
  return (
    <AnimatePresence>
      <React.Fragment key={burstKey}>
        {pieces.map((i) => {
          const angle = (i / pieces.length) * Math.PI * 2;
          const dist = 70 + Math.random() * 60;
          const x = Math.cos(angle) * dist;
          const y = Math.sin(angle) * dist - 30;
          const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
          return (
            <motion.span
              key={i}
              className="scale-lab-confetti-piece"
              style={{ background: color }}
              initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
              animate={{ x, y, opacity: 0, rotate: Math.random() * 360, scale: 0.6 }}
              transition={{ duration: 0.9 + Math.random() * 0.4, ease: 'easeOut' }}
            />
          );
        })}
      </React.Fragment>
    </AnimatePresence>
  );
}

export default function ScaleReader({ onComplete }) {
  const [round, setRound]             = useState(0);
  const [setup, setSetup]             = useState(null);
  const [squares, setSquares]         = useState(0);
  const [dragging, setDragging]       = useState(false);
  const [result, setResult]           = useState(null); // 'correct' | 'wrong' | null
  const [score, setScore]             = useState(0);
  const [confettiKey, setConfettiKey] = useState(0);
  const [showInstructions, setShowInstructions] = useState(true);
  const [showFinish, setShowFinish]   = useState(false);

  const trackRef = useRef(null);
  const feedbackRef = useRef(null);
  const actionBtnRef = useRef(null);
  const lastTick = useRef(0);
  const squaresRef = useRef(0);
  const justDraggedRef = useRef(false);

  const newRound = () => {
    setSetup(genRound());
    setSquares(0);
    squaresRef.current = 0;
    setResult(null);
  };

  useEffect(() => { newRound(); }, []);

  const squaresFromClientY = useCallback((clientY, steps) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.height === 0) return 0;
    const pxPerSquare = rect.height / steps;
    const fromBottom = rect.bottom - clientY;
    const raw = Math.round(fromBottom / pxPerSquare);
    return Math.max(0, Math.min(steps, raw));
  }, []);

  const evaluate = useCallback((finalSquares, ds, target, correctSquares) => {
    const isCorrect = finalSquares === correctSquares;
    if (isCorrect) {
      sounds.correct();
      vibrate([20, 30, 20, 30, 70]);
      setScore((s) => s + 1);
      setConfettiKey((k) => k + 1);
      const msg = SUCCESS_MESSAGES[Math.floor(Math.random() * SUCCESS_MESSAGES.length)];
      setResult({ type: 'correct', message: `${msg} ${target.label} = ${finalSquares} × ${ds.scale} = ${target.value}.` });
    } else {
      sounds.wrong();
      vibrate(90);
      const hint = finalSquares > correctSquares
        ? "That's too many squares — drag back down to the top of the bar."
        : "Not quite there yet — drag a little higher, right to the top of the bar.";
      setResult({ type: 'wrong', message: hint });
    }
    requestAnimationFrame(() => {
      feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      actionBtnRef.current?.focus();
    });
  }, []);

  // ── Pointer drag handling (mouse + touch + pen, via native Pointer Events) ──
  useEffect(() => {
    if (!dragging || !setup) return;
    const { ds, target, correctSquares, steps } = setup;

    const onMove = (e) => {
      const next = squaresFromClientY(e.clientY, steps);
      if (next !== squaresRef.current) {
        squaresRef.current = next;
        setSquares(next);
        if (Date.now() - lastTick.current > 40) {
          sounds.click();
          vibrate(10);
          lastTick.current = Date.now();
        }
      }
    };
    const onUp = (e) => {
      setDragging(false);
      // Swallow the browser's synthetic "click" that follows a pointer
      // release on the same element — without this, tapTrack would fire
      // a second time and double-evaluate the same answer.
      justDraggedRef.current = true;
      setTimeout(() => { justDraggedRef.current = false; }, 300);
      const finalSquares = squaresFromClientY(e.clientY, steps);
      squaresRef.current = finalSquares;
      setSquares(finalSquares);
      evaluate(finalSquares, ds, target, correctSquares);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragging, setup, squaresFromClientY, evaluate]);

  if (!setup) return null;
  const { ds, target, correctSquares, steps } = setup;
  const locked = result?.type === 'correct';

  const startDrag = (e) => {
    if (locked) return;
    e.preventDefault();
    setResult(null);
    setDragging(true);
  };

  const tapTrack = (e) => {
    if (locked || dragging || justDraggedRef.current) return;
    const next = squaresFromClientY(e.clientY, steps);
    squaresRef.current = next;
    sounds.click();
    setSquares(next);
    evaluate(next, ds, target, correctSquares);
  };

  const onHandleKeyDown = (e) => {
    if (locked) return;
    let next = squares;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') next = Math.min(steps, squares + 1);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') next = Math.max(0, squares - 1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = steps;
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      evaluate(squares, ds, target, correctSquares);
      return;
    } else return;
    e.preventDefault();
    if (next !== squares) {
      sounds.click(); vibrate(10); setResult(null);
      squaresRef.current = next;
      setSquares(next);
    }
  };

  const handleNext = () => {
    const next = round + 1;
    if (next >= ROUNDS) { setShowFinish(true); return; }
    setRound(next);
    newRound();
  };

  const tryAgain = () => { setResult(null); };
  const finishStation = () => { onComplete?.(score); };

  const gridlines = Array.from({ length: steps + 1 }, (_, s) => ({ s, value: s * ds.scale, pct: (1 - s / steps) * 100 }));
  const fillPct = (squares / steps) * 100;
  const fillClass = result?.type === 'correct' ? ' correct' : result?.type === 'wrong' ? ' wrong' : '';

  return (
    <div className="scale-lab">

      <div className="scale-lab-topbar">
        <span>Round {round + 1} / {ROUNDS}</span>
        <div className="scale-lab-topbar-stats">
          <span>Score: {score} / {round}</span>
          <button type="button" className="scale-lab-help-btn" aria-label="Show instructions" onClick={() => setShowInstructions(true)}>?</button>
        </div>
      </div>

      <div className="scale-lab-prompt">
        🖐️ Drag <strong>{target.label}</strong>&apos;s bar up to the right height!
      </div>

      <div className="scale-lab-chart-outer">
        <div className="scale-lab-plot">
          <div className="scale-lab-gridlines">
            {gridlines.map((g) => (
              <div key={g.s} className="scale-lab-gridline" style={{ top: `${g.pct}%` }}>
                <span className="scale-lab-gridline-label">{g.value}</span>
              </div>
            ))}
          </div>

          {ds.data.map((d) => {
            if (d.label !== target.label) {
              const pct = (d.value / (steps * ds.scale)) * 100;
              return (
                <div key={d.label} className="scale-lab-bar-col">
                  <div className="scale-lab-bar-static" style={{ height: `${pct}%` }} />
                </div>
              );
            }
            return (
              <div key={d.label} className="scale-lab-bar-col">
                <div
                  ref={trackRef}
                  className="scale-lab-bar-track"
                  onClick={tapTrack}
                  role="slider"
                  tabIndex={0}
                  aria-label={`Set ${target.label} bar height in squares`}
                  aria-valuemin={0}
                  aria-valuemax={steps}
                  aria-valuenow={squares}
                  aria-valuetext={`${squares} squares, ${squares * ds.scale}`}
                  onKeyDown={onHandleKeyDown}
                >
                  <motion.div
                    className={`scale-lab-bar-fill${fillClass}`}
                    animate={{ height: `${fillPct}%` }}
                    transition={dragging ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 26 }}
                  />
                  <div
                    className="scale-lab-bar-handle"
                    style={{ bottom: `${fillPct}%` }}
                    onPointerDown={startDrag}
                    aria-hidden="true"
                  >
                    ✋
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="scale-lab-labels-row">
          {ds.data.map((d) => (
            <div key={d.label} className="scale-lab-label-col">
              <span className="lc-emoji">{d.emoji}</span>{d.label}
            </div>
          ))}
        </div>
      </div>

      <div className="scale-lab-readout">
        {squares} <span className="op">×</span> {ds.scale} <span className="op">=</span> {squares * ds.scale}
      </div>

      <div className="scale-lab-feedback-slot" ref={feedbackRef}>
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className={`scale-lab-feedback-banner ${result.type}`}
            >
              {result.type === 'correct' ? '🎉 ' : '🤔 '}{result.message}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="scale-lab-actions">
          {result?.type === 'wrong' && (
            <Button ref={actionBtnRef} variant="outline" size="sm" onClick={tryAgain}>Try Again 🔄</Button>
          )}
          {result?.type === 'correct' && (
            <Button ref={actionBtnRef} variant="primary" size="sm" onClick={handleNext}>
              {round + 1 >= ROUNDS ? 'Finish ⭐' : 'Next Round →'}
            </Button>
          )}
        </div>
      </div>

      <ConfettiBurst burstKey={confettiKey} />

      <AnimatePresence>
        {showInstructions && (
          <motion.div className="scale-lab-modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="scale-lab-modal" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }}>
              <div className="scale-lab-modal-emoji">📏</div>
              <div className="scale-lab-modal-title">Welcome to Scale Lab!</div>
              <div className="scale-lab-modal-body">
                <ul style={{ paddingLeft: 18 }}>
                  <li>👀 Check the scale on the left — every square stands for that many.</li>
                  <li>✋ Grab the handle and drag the bar up (or tap anywhere on the bar).</li>
                  <li>🔢 Watch the formula update live as you drag.</li>
                  <li>🎯 Let go at the right height — that&apos;s your answer!</li>
                  <li>⌨️ Or focus the bar and use the arrow keys.</li>
                </ul>
              </div>
              <Button variant="primary" size="sm" onClick={() => setShowInstructions(false)} style={{ width: '100%' }}>
                Got it! 👍
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showFinish && (
          <motion.div className="scale-lab-modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="scale-lab-modal" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }}>
              <div className="scale-lab-modal-emoji">🏆</div>
              <div className="scale-lab-modal-title">Congratulations!</div>
              <div className="scale-lab-modal-stars">
                {[0, 1, 2].map((i) => <span key={i}>{i < score ? '⭐' : '☆'}</span>)}
              </div>
              <div className="scale-lab-modal-body" style={{ textAlign: 'center' }}>
                You built {score} out of {ROUNDS} bars perfectly. Scale Lab complete! 🎉
              </div>
              <Button variant="primary" size="sm" onClick={finishStation} style={{ width: '100%' }}>
                Continue →
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
