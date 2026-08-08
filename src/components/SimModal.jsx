// src/components/SimModal.jsx
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lightbulb, HelpCircle, Trophy, AlertTriangle, CheckCircle } from 'lucide-react';
import Button from './Button.jsx';
import { sounds } from '../utils/audio.js';

/**
 * Animated Modal / Popup component for Instructions, Hints, Success,
 * Errors, Achievements, and Summaries.
 */
export default function SimModal({
  isOpen,
  onClose,
  title,
  type = 'instruction', // 'instruction' | 'hint' | 'success' | 'error' | 'achievement'
  children,
  actionText = 'Got It! 🚀',
  onAction,
  icon,
}) {
  useEffect(() => {
    if (isOpen) {
      if (type === 'success' || type === 'achievement') sounds.fanfare?.();
      else if (type === 'hint' || type === 'instruction') sounds.pop?.();
      else if (type === 'error') sounds.wrong?.();
    }
  }, [isOpen, type]);

  if (!isOpen) return null;

  const typeIcons = {
    instruction: <HelpCircle className="modal-header-icon text-blue-400" size={32} />,
    hint: <Lightbulb className="modal-header-icon text-amber-400" size={32} />,
    success: <CheckCircle className="modal-header-icon text-emerald-400" size={32} />,
    error: <AlertTriangle className="modal-header-icon text-rose-400" size={32} />,
    achievement: <Trophy className="modal-header-icon text-amber-300" size={32} />,
  };

  const badgeColors = {
    instruction: 'var(--blue-bright, #3f51b5)',
    hint: 'var(--gold, #ffc107)',
    success: 'var(--green, #4caf50)',
    error: 'var(--red, #ef5350)',
    achievement: 'linear-gradient(135deg, #ffc107, #ff9800)',
  };

  return (
    <AnimatePresence>
      <div className="sim-modal-overlay">
        <motion.div
          className="sim-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />
        <motion.div
          className={`sim-modal-card sim-modal--${type}`}
          initial={{ opacity: 0, scale: 0.85, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 10 }}
          transition={{ type: 'spring', damping: 22, stiffness: 300 }}
          role="dialog"
          aria-modal="true"
        >
          <button
            className="sim-modal-close"
            onClick={() => { sounds.click?.(); onClose(); }}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>

          <div className="sim-modal-header">
            <div className="sim-modal-badge" style={{ background: badgeColors[type] }}>
              {icon || typeIcons[type]}
            </div>
            {title && <h3 className="sim-modal-title">{title}</h3>}
          </div>

          <div className="sim-modal-body">
            {children}
          </div>

          <div className="sim-modal-footer">
            <Button
              variant={type === 'error' ? 'outline' : 'primary'}
              size="md"
              onClick={() => {
                sounds.click?.();
                if (onAction) onAction();
                else onClose();
              }}
            >
              {actionText}
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
