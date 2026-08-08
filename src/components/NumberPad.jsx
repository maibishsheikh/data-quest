// src/components/NumberPad.jsx
import React, { useEffect, useCallback } from 'react';
import { sounds } from '../utils/audio.js';

export default function NumberPad({ value = '', onChange, onSubmit, maxLength = 5 }) {
  const handleKey = useCallback((key) => {
    sounds.click();
    if (key === '⌫' || key === 'Backspace' || key === 'Delete') {
      onChange(value.slice(0, -1));
    } else if (key === '✓' || key === 'Enter') {
      if (value) onSubmit();
    } else if (/^[0-9]$/.test(key)) {
      if (value.length < maxLength) onChange(value + key);
    }
  }, [value, onChange, onSubmit, maxLength]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if user is typing into an input field or text area
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleKey(e.key);
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        handleKey('⌫');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleKey('✓');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKey]);

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, width: '100%', maxWidth: 280 }}>
      <div className="num-display">{value || '?'}</div>
      <div className="number-pad">
        {keys.map((k) => (
          <button
            key={k}
            className={`num-key${k === '⌫' ? ' del' : ''}${k === '✓' ? ' submit' : ''}`}
            onClick={() => handleKey(k)}
            aria-label={k === '⌫' ? 'delete' : k === '✓' ? 'submit' : k}
          >
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}
