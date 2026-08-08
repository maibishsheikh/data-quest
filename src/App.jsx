// src/App.jsx
import React, { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import './App.css';

import IntroScreen    from './components/IntroScreen.jsx';
import PhaseNav       from './components/PhaseNav.jsx';
import FloatingSymbols from './components/FloatingSymbols.jsx';

import WonderPhase   from './features/wonder/WonderPhase.jsx';
import StoryPhase    from './features/story/StoryPhase.jsx';
import SimulatePhase from './features/simulate/SimulatePhase.jsx';
import PracticePhase from './features/practice/PracticePhase.jsx';
import ReflectPhase  from './features/reflect/ReflectPhase.jsx';

import { useAudio } from './core/audio/useAudio.js';
import { resetSession } from './core/questions/questionFactory.js';

const PHASE_ORDER = ['intro', 'wonder', 'story', 'simulate', 'practice', 'reflect'];

const fadeVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.35 } },
  exit:    { opacity: 0, transition: { duration: 0.22 } },
};

export default function App() {
  const [phase, setPhase] = useState('intro');
  const { audioEnabled, toggleAudio, playNarration, stop } = useAudio();

  const go = useCallback((targetPhase) => {
    stop();
    setPhase(targetPhase);
  }, [stop]);

  const advance = useCallback(() => {
    stop();
    const idx = PHASE_ORDER.indexOf(phase);
    if (idx < PHASE_ORDER.length - 1) setPhase(PHASE_ORDER[idx + 1]);
  }, [phase, stop]);

  const goHome = useCallback(() => { stop(); setPhase('intro'); }, [stop]);

  const restart = useCallback(() => {
    stop();
    resetSession();
    setPhase('wonder');
  }, [stop]);

  const audioProps = { playNarration, stop, audioEnabled };

  return (
    <div className="app-container app-shell">
      <FloatingSymbols />
      
      {phase !== 'intro' && (
        <header className="app-header">
          <button className="home-btn" onClick={goHome} aria-label="Home">🏠 Home</button>
          
          <div className="header-progress">
            <PhaseNav
              currentPhase={phase}
              onPhaseClick={go}
              audioEnabled={audioEnabled}
              onToggleAudio={toggleAudio}
            />
          </div>
        </header>
      )}

      <main className={`phase-content ${phase === 'intro' ? 'phase-content--intro' : ''}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={phase}
            variants={fadeVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className={`phase-frame phase-frame--${phase}`}
            style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}
          >
            {phase === 'intro'    && <IntroScreen onBegin={() => go('wonder')} onSelectPhase={go} />}
            {phase === 'wonder'   && <WonderPhase   onComplete={advance} {...audioProps} />}
            {phase === 'story'    && <StoryPhase     onComplete={advance} {...audioProps} />}
            {phase === 'simulate' && <SimulatePhase  onComplete={advance} {...audioProps} />}
            {phase === 'practice' && <PracticePhase  onComplete={advance} {...audioProps} />}
            {phase === 'reflect'  && <ReflectPhase   onHome={goHome} onRestart={restart} />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
