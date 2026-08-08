// src/features/practice/QuestionCard.jsx
import React from 'react';
import HintBubble from '../../components/HintBubble.jsx';
import BarChartDiagram from '../../components/BarChartDiagram.jsx';
import BarPairCompareDiagram from '../../components/BarPairCompareDiagram.jsx';
import DataTableDiagram from '../../components/DataTableDiagram.jsx';

/**
 * Renders a single question card with topic badge, visual aid(s),
 * question text, option grid, optional hint, and mascot row.
 */
export default function QuestionCard({
  question,
  selected,
  confirmed,
  onSelect,
  showHint,
  worldAccent,
}) {
  const { type, questionText, visual, secondaryVisual, options, correctAnswer, explanation,
    chartData, scale, barA, barB, tableRows, unit } = question;

  const topicLabel = type.replace(/([A-Z])/g, ' $1').trim().toLowerCase();

  return (
    <div className="question-card glass-card">
      {/* Topic badge */}
      <div className="topic-badge" style={{ borderColor: `${worldAccent}66`, color: worldAccent }}>
        {topicLabel}
      </div>

      {/* Question text */}
      <p className="question-text">{questionText}</p>

      {/* Visual aid(s) */}
      {visual === 'barChart' && chartData && (
        <div className="question-visual">
          <BarChartDiagram data={chartData} scale={scale} />
        </div>
      )}
      {visual === 'barPair' && barA && barB && (
        <div className="question-visual">
          <BarPairCompareDiagram barA={barA} barB={barB} scale={scale} />
        </div>
      )}
      {visual === 'dataTable' && tableRows && (
        <div className="question-visual">
          <DataTableDiagram rows={tableRows} unit={unit} />
        </div>
      )}
      {secondaryVisual === 'dataTable' && tableRows && (
        <div className="question-visual">
          <DataTableDiagram rows={tableRows} unit={unit} />
        </div>
      )}

      {/* Hint */}
      {showHint && !confirmed && (
        <HintBubble>{question.hint1}</HintBubble>
      )}

      {/* Options */}
      <div className="options-grid">
        {options.map((opt, idx) => {
          let cls = 'option-btn';
          if (confirmed) {
            if (opt === correctAnswer) cls += ' correct';
            else if (opt === selected) cls += ' wrong';
            else cls += ' disabled';
          } else if (selected === opt) {
            cls += ' selected';
          }
          return (
            <button key={idx} className={cls} onClick={() => onSelect(opt)} disabled={confirmed}>
              {typeof opt === 'number' ? opt.toLocaleString() : opt}
            </button>
          );
        })}
      </div>

      {/* Explanation shown after confirmation */}
      {confirmed && explanation && (
        <div style={{
          marginTop: 14,
          padding: '10px 14px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.9rem',
          color: 'rgba(255,255,255,0.8)',
        }}>
          💡 {explanation}
        </div>
      )}

      {/* Mascot */}
      <div className="mascot-container" style={{ marginTop: 16 }}>
        <span className="mascot" aria-hidden="true">🦉</span>
        <div className="speech-bubble">
          {confirmed
            ? selected === correctAnswer
              ? "Brilliant! You read that graph perfectly! 🎉"
              : "Keep trying! Check the scale and count the squares! 💪"
            : "Check the scale first, then count carefully."}
        </div>
      </div>
    </div>
  );
}
