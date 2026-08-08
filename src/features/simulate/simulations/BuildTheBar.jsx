// src/features/simulate/simulations/BuildTheBar.jsx
import React, { useState, useEffect } from 'react';
import Button from '../../../components/Button.jsx';
import BarChartDiagram from '../../../components/BarChartDiagram.jsx';
import { sounds } from '../../../utils/audio.js';
import { genDataSet } from '../../../core/questions/questionBank.js';

const ROUNDS = 3;
const SCALE_OPTIONS = [2, 5, 10];

export default function BuildTheBar({ onComplete }) {
  const [round, setRound] = useState(0);
  const [setup, setSetup] = useState(null);
  const [chosenScale, setChosenScale] = useState(null);
  const [barValues, setBarValues] = useState([]);
  const [confirmed, setConfirmed] = useState(false);
  const [score, setScore] = useState(0);

  const newRound = () => {
    const ds = genDataSet(1); // kid-friendly data set
    setSetup({ ds });
    setChosenScale(null);
    setBarValues(ds.data.map(() => 0));
    setConfirmed(false);
  };

  useEffect(() => { newRound(); }, []);
  if (!setup) return null;

  const { ds } = setup;
  const isScaleCorrect = chosenScale === ds.scale;
  const areBarsCorrect = barValues.every((v, i) => v === ds.data[i].value);
  const isAllCorrect = isScaleCorrect && areBarsCorrect;

  const adjustBar = (index, delta) => {
    sounds.drop?.();
    const step = chosenScale || 5;
    setBarValues(prev => {
      const next = [...prev];
      next[index] = Math.max(0, Math.min(50, next[index] + delta * step));
      return next;
    });
  };

  const handleSubmit = () => {
    if (!chosenScale || confirmed) return;
    setConfirmed(true);
    if (isAllCorrect) {
      sounds.correct?.();
      setScore(s => s + 1);
    } else {
      sounds.wrong?.();
    }
  };

  const handleNext = () => {
    const next = round + 1;
    if (next >= ROUNDS) {
      onComplete?.(score);
      return;
    }
    setRound(next);
    newRound();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', flex: 1, minHeight: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.82rem', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
        <span>Round {round + 1} / {ROUNDS}</span>
        <span>Score: {score}/{round}</span>
      </div>

      <p className="sim-instruction" style={{ textAlign: 'center', marginBottom: 8, fontWeight: 700, color: 'var(--gold)' }}>
        Step 1: Pick the scale step, then click + / - to build each bar to match the table!
      </p>

      {/* Target Data Table */}
      <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 'var(--radius-md)', padding: '10px 14px', marginBottom: 12, border: '1px solid rgba(255,255,255,0.1)', flexShrink: 0 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9rem', marginBottom: 6, color: 'var(--text-primary)', textAlign: 'center' }}>
          📋 Target Table: {ds.context}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-around', gap: 8, flexWrap: 'wrap' }}>
          {ds.data.map(item => (
            <div key={item.label} style={{ textAlign: 'center', fontSize: '0.85rem' }}>
              <span>{item.emoji} {item.label}: </span>
              <strong style={{ color: 'var(--gold)', fontSize: '1rem' }}>{item.value}</strong>
            </div>
          ))}
        </div>
      </div>

      {/* Scale Step Selector */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 14, flexShrink: 0 }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}>1 square =</span>
        {SCALE_OPTIONS.map(sc => (
          <button
            key={sc}
            onClick={() => { sounds.click?.(); setChosenScale(sc); }}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '0.9rem',
              border: '1.5px solid',
              borderColor: chosenScale === sc ? 'var(--gold)' : 'rgba(255,255,255,0.2)',
              background: chosenScale === sc ? 'rgba(255,193,7,0.2)' : 'rgba(255,255,255,0.05)',
              color: chosenScale === sc ? 'var(--gold)' : 'var(--text-primary)',
              cursor: 'pointer',
            }}
          >
            {sc} items
          </button>
        ))}
      </div>

      {/* Interactive Bar Building */}
      {chosenScale && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginBottom: 14, flexWrap: 'wrap', flexShrink: 0 }}>
          {ds.data.map((item, idx) => (
            <div key={item.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.04)', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{item.emoji} {item.label}</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--gold)' }}>{barValues[idx]}</div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  onClick={() => adjustBar(idx, -1)}
                  disabled={confirmed || barValues[idx] <= 0}
                  style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', fontSize: '1.1rem', cursor: 'pointer' }}
                >
                  -
                </button>
                <button
                  onClick={() => adjustBar(idx, 1)}
                  disabled={confirmed || barValues[idx] >= 50}
                  style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', fontSize: '1.1rem', cursor: 'pointer' }}
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Live Graph Preview */}
      {chosenScale && (
        <div style={{ maxWidth: 360, margin: '0 auto 12px', width: '100%', flexShrink: 0 }}>
          <BarChartDiagram
            data={ds.data.map((d, i) => ({ ...d, value: barValues[i] }))}
            scale={chosenScale}
          />
        </div>
      )}

      <div style={{ marginTop: 'auto', paddingTop: 8, flexShrink: 0 }}>
        {!confirmed ? (
          <Button variant="primary" size="sm" onClick={handleSubmit} disabled={!chosenScale} style={{ width: '100%' }}>
            Check Bar Chart ✓
          </Button>
        ) : (
          <>
            <div style={{
              padding: '8px 14px', borderRadius: 'var(--radius-md)', marginBottom: 8,
              background: isAllCorrect ? 'rgba(0,230,118,0.12)' : 'rgba(255,82,82,0.12)',
              border: `1px solid ${isAllCorrect ? 'rgba(0,230,118,0.4)' : 'rgba(255,82,82,0.4)'}`,
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem', textAlign: 'center',
            }}>
              {isAllCorrect
                ? '🎉 Perfect! Scale and bar heights match the table exactly!'
                : `💡 Correct scale was 1 square = ${ds.scale}. Adjust the scale and bars carefully!`}
            </div>
            <Button variant="primary" size="sm" onClick={handleNext} style={{ width: '100%' }}>
              {round + 1 >= ROUNDS ? 'Finish Station ⭐' : 'Next Round →'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
