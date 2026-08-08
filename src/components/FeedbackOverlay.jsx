// src/components/FeedbackOverlay.jsx
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button.jsx';
import { sounds } from '../utils/audio.js';

/**
 * Fullscreen blurred feedback overlay card matching the reference module standard.
 *
 * Props:
 *  - visible: boolean
 *  - correct: boolean
 *  - message: string (e.g. "Excellent! 🎉" or "Not Quite Yet! 💡")
 *  - explanation: string (detailed subtext)
 *  - xpReward: number (optional XP float badge e.g. 20)
 *  - onNext: () => void (called when Next button clicked or auto-advanced)
 *  - onRetry: () => void (called when Try Again button clicked)
 *  - autoAdvanceMs: number (optional auto-dismiss timer for correct answers)
 */
export default function FeedbackOverlay({
  visible,
  correct,
  message,
  explanation,
  xpReward = 20,
  onNext,
  onRetry,
  autoAdvanceMs,
}) {
  useEffect(() => {
    if (visible) {
      if (correct) {
        sounds.correct?.();
        sounds.fanfare?.();
        if (autoAdvanceMs && onNext) {
          const timer = setTimeout(onNext, autoAdvanceMs);
          return () => clearTimeout(timer);
        }
      } else {
        sounds.wrong?.();
        sounds.retry?.();
      }
    }
  }, [visible, correct, autoAdvanceMs, onNext]);

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="feedback-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <motion.div
          className={`feedback-content ${correct ? 'correct' : 'wrong'}`}
          initial={{ scale: 0.7, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: -20 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        >
          {/* Floating XP Badge for Correct Answers */}
          {correct && xpReward > 0 && (
            <motion.div
              className="xp-float-badge"
              initial={{ y: 0, opacity: 1 }}
              animate={{ y: -60, opacity: 0 }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
            >
              +{xpReward} XP ⭐
            </motion.div>
          )}

          <div className="feedback-emoji">
            {correct ? '🎉' : '💡'}
          </div>

          <h3 className="feedback-message">
            {message || (correct ? 'Excellent! 🎉' : 'Not Quite Yet! 💡')}
          </h3>

          {explanation && (
            <p className="feedback-sub">
              {explanation}
            </p>
          )}

          <div className="feedback-actions">
            {correct ? (
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  sounds.click?.();
                  if (onNext) onNext();
                }}
              >
                Next Question ➔
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  sounds.click?.();
                  if (onRetry) onRetry();
                }}
              >
                Try Again 🔄
              </Button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
