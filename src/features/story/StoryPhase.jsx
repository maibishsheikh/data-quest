// src/features/story/StoryPhase.jsx
import React, { useState, useEffect } from 'react';
import './StoryPhase.css';
import Mascot from '../../components/shared/Mascot.jsx';
import { STORY_SLIDES } from './storyScripts/slides.js';
import { storyNarrations } from '../../utils/narration.js';

import story1 from '../../assets/story/1.png';
import story2 from '../../assets/story/2.png';
import story3 from '../../assets/story/3.png';
import story4 from '../../assets/story/4.png';

const SLIDE_IMAGES = [story1, story2, story3, story4];

const CHAR_DIALOGUE = [
  '"There are so many marks — I can\'t tell which fruit is the favourite!" — Maya 🍎',
  '"Now it\'s organised, but I still have to read every number one by one." — Ben 📋',
  '"Each square stands for 5 votes — now we can read any bar in a glance!" — Tally the Owl 🦉',
  '"With a bar graph, comparing and adding up data is quick and clear!" — Maya 🎉',
];

function StoryImage({ slideIndex, title }) {
  return (
    <div className="story-image-box">
      <img
        src={SLIDE_IMAGES[slideIndex]}
        alt={title}
        style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '14px' }}
      />
    </div>
  );
}

export default function StoryPhase({ onComplete, playNarration, stop }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const total = STORY_SLIDES.length;
  const slide = STORY_SLIDES[currentSlide];
  const isLast = currentSlide === total - 1;

  useEffect(() => {
    const seg = storyNarrations.classSurvey[currentSlide];
    if (seg) {
      playNarration?.([seg]);
    }
    return () => { stop?.(); };
  }, [currentSlide, playNarration, stop]);

  const goToNext = () => {
    stop?.();
    if (isLast) {
      onComplete?.();
    } else {
      setCurrentSlide(prev => prev + 1);
    }
  };

  const goToPrev = () => {
    stop?.();
    if (currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
    }
  };

  return (
    <div className="story-wrap">
      <div className="story-card glass-card anim-slide-up" key={currentSlide}>
        {/* Header */}
        <div className="story-header">
          <span className="story-phase-label">📖 Maya's Class Survey</span>
          <div className="story-dots">
            {STORY_SLIDES.map((_, i) => (
              <span key={i} className={`story-dot ${i === currentSlide ? 'active' : ''} ${i < currentSlide ? 'done' : ''}`} />
            ))}
          </div>
          <span className="story-counter">{currentSlide + 1} / {total}</span>
        </div>

        {/* 2-Column Body: Image col + Text col */}
        <div className="story-body">
          <div className="story-image-col">
            <StoryImage slideIndex={currentSlide} title={slide.title} />
          </div>
          <div className="story-text-col">
            <h2 className="story-panel-title subheadline">{slide.title}</h2>
            <p className="story-panel-text body-text">{slide.text}</p>
            <div className="story-mascot-row">
              <Mascot
                mood={currentSlide === 3 ? 'celebrating' : 'happy'}
                message={CHAR_DIALOGUE[currentSlide]}
                size="sm"
              />
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="story-nav">
          <button
            className="btn-outline"
            onClick={goToPrev}
            disabled={currentSlide === 0}
            aria-label="Previous slide"
          >
            ← Previous
          </button>
          <button className="btn-primary" onClick={goToNext} aria-label="Next slide">
            {currentSlide < total - 1 ? 'Next →' : 'Start Simulating! 🧪'}
          </button>
        </div>
      </div>
    </div>
  );
}
