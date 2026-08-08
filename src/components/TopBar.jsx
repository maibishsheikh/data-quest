import React from 'react';
import { Volume2, VolumeX, Home } from 'lucide-react';

/**
 * Fixed top-bar controls: home button and audio toggle
 * grouped together top-left in an adjacent, non-overlapping container.
 */
export default function TopBar({ audioEnabled, onToggleAudio, onHome, showHome = true }) {
  return (
    <div className="header-left-controls">
      {showHome && (
        <button
          className="home-btn"
          aria-label="Go to home / intro screen"
          onClick={onHome}
        >
          <Home size={18} />
          <span>Home</span>
        </button>
      )}
      <button
        className="audio-btn"
        aria-label={audioEnabled ? 'Mute narration' : 'Unmute narration'}
        onClick={onToggleAudio}
        title={audioEnabled ? 'Mute audio' : 'Unmute audio'}
      >
        {audioEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
      </button>
    </div>
  );
}
