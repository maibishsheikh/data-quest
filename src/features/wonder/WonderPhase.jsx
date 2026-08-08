// src/features/wonder/WonderPhase.jsx
import React, { useMemo, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import './WonderPhase.css';
import Mascot from '../../components/shared/Mascot.jsx';
import { WONDER_QUESTIONS } from './wonder.constants.js';
import { wonderHookNarration } from '../../utils/narration.js';

const PARTICLES = ['📊', '🍎', '🍌', '📈', '📐', '⭐', '🏆', '🎯', '💡', '🧩'];

export default function WonderPhase({ onComplete, playNarration }) {
  const wonder = useMemo(
    () => WONDER_QUESTIONS[Math.floor(Math.random() * WONDER_QUESTIONS.length)],
    []
  );
  const narrationFiredRef = useRef(false);

  useEffect(() => {
    if (!narrationFiredRef.current) {
      narrationFiredRef.current = true;
      const segments = wonderHookNarration(wonder);
      if (segments.length > 0) playNarration?.(segments);
    }
  }, [wonder, playNarration]);

  return (
    <div className="wonder-wrap">
      {/* Floating particles */}
      <div className="wonder-particles" aria-hidden="true">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="wonder-particle"
            style={{
              left: `${5 + (i * 9.5) % 90}%`,
              top: `${5 + (i * 7) % 80}%`,
              animationDelay: `${i * 0.6}s`,
              fontSize: `${1 + (i % 3) * 0.4}rem`,
            }}
          >
            {p}
          </span>
        ))}
      </div>

      <div className="wonder-content anim-slide-up">
        {/* Main hook card */}
        <div className="wonder-card glass-card">
          <div className="wonder-stadium-icon" aria-hidden="true">{wonder.emoji}</div>
          <h1 className="wonder-title headline">The Big Mystery!</h1>

          <div className="wonder-question-card">
            <p className="body-text wonder-q">
              Hmm, I wonder! <strong className="wonder-em">{wonder.question}</strong>
            </p>
            <p className="body-text wonder-q" style={{ marginTop: 6 }}>
              <span className="wonder-highlight">{wonder.subtext}</span>
            </p>
          </div>

          {/* Mascot */}
          <div className="wonder-mascot-row">
            <Mascot
              mood="curious"
              message="Let's investigate how bar graphs turn numbers into heights!"
              size="sm"
            />
          </div>

          <button className="btn-primary wonder-cta" onClick={onComplete}>
            🔍 Let's Investigate!
          </button>
        </div>
      </div>
    </div>
  );
}
