import React from 'react';
import './ProgressMap.css';

export const JOURNEY_ITEMS = [
  { icon: '🤔', label: 'Wonder', phase: 'wonder', num: '01' },
  { icon: '📖', label: 'Story', phase: 'story', num: '02' },
  { icon: '🧪', label: 'Simulate', phase: 'simulate', num: '03' },
  { icon: '🎮', label: 'Practice', phase: 'practice', num: '04' },
  { icon: '📓', label: 'Reflect', phase: 'reflect', num: '05' },
];

/**
 * Fixed top-centre JourneyBar matching reference pill navigation.
 * Audio toggle sits to the right of the pill (matching reference ProgressMap).
 */
export default function PhaseNav({ currentPhase, onPhaseClick, audioEnabled, onToggleAudio }) {
  if (currentPhase === 'intro') return null;

  return (
    <nav className="progress-bar-nav" role="navigation" aria-label="Learning journey phases">
      <div className="progress-bar-pill">
        {JOURNEY_ITEMS.map((item, idx) => {
          const isActive = currentPhase === item.phase;
          return (
            <React.Fragment key={item.phase}>
              <div
                className={`step-item ${isActive ? 'active' : ''}`}
                onClick={() => onPhaseClick(item.phase)}
                role="button"
                tabIndex={0}
                aria-label={`Go to ${item.label} phase`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onPhaseClick(item.phase);
                  }
                }}
              >
                <span className={`step-circle ${isActive ? 'circle-active' : 'circle-idle'}`}>
                  {item.num}
                </span>
                <span className="step-label">
                  <span className="step-label-icon">{item.icon}</span> {item.label}
                </span>
              </div>
              {idx < JOURNEY_ITEMS.length - 1 && <span className="step-divider">—</span>}
            </React.Fragment>
          );
        })}
      </div>

      {onToggleAudio && (
        <button
          className="audio-btn"
          onClick={onToggleAudio}
          aria-label={audioEnabled ? 'Mute audio' : 'Unmute audio'}
          title={audioEnabled ? 'Mute audio' : 'Unmute audio'}
        >
          {audioEnabled ? '🔊' : '🔇'}
        </button>
      )}
    </nav>
  );
}
