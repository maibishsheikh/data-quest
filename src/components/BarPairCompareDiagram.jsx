// src/components/BarPairCompareDiagram.jsx
// Topic-adapted equivalent of the reference module's LinePairDiagram.
// Zooms in on exactly the two bars a "how many more/fewer" question is
// asking about, drawn on the same gridline-per-scale-step convention as
// BarChartDiagram so the comparison stays genuinely readable.

const CHART_W = 280;
const CHART_H = 248;
const LEFT_PAD = 42;
const RIGHT_PAD = 20;
const TOP_PAD = 16;
const BASELINE = 172;

export default function BarPairCompareDiagram({ barA, barB, scale = 5 }) {
  const maxValue = Math.max(barA.value, barB.value, scale);
  const steps = Math.ceil(maxValue / scale) + 1;
  const axisMax = steps * scale;
  const plotH = BASELINE - TOP_PAD;
  const plotW = CHART_W - LEFT_PAD - RIGHT_PAD;
  const slotW = plotW / 2;
  const barW = 56;

  const gridLines = [];
  const labelEvery = steps > 6 ? Math.ceil(steps / 6) : 1;
  for (let s = 0; s <= steps; s++) {
    const y = BASELINE - (s * scale / axisMax) * plotH;
    gridLines.push(
      <g key={s}>
        <line x1={LEFT_PAD} y1={y} x2={CHART_W - RIGHT_PAD} y2={y} stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        {s % labelEvery === 0 && (
          <text x={LEFT_PAD - 8} y={y + 4} textAnchor="end" className="chart-axis-label">{s * scale}</text>
        )}
      </g>,
    );
  }

  const bars = [barA, barB];
  const colors = ['#4A90D9', '#FF8A50'];

  return (
    <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} className="bar-pair-diagram" role="img"
      aria-label={`Compare ${barA.label} and ${barB.label}`}>
      <g>{gridLines}</g>
      <line x1={LEFT_PAD} y1={TOP_PAD - 4} x2={LEFT_PAD} y2={BASELINE} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
      <line x1={LEFT_PAD} y1={BASELINE} x2={CHART_W - RIGHT_PAD} y2={BASELINE} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />

      {bars.map((d, i) => {
        const cx = LEFT_PAD + slotW * (i + 0.5);
        const h = (d.value / axisMax) * plotH;
        return (
          <g key={d.label}>
            <rect x={cx - barW / 2} y={BASELINE - h} width={barW} height={h} rx="4" fill={colors[i]} />
            <text x={cx} y={BASELINE + 26} textAnchor="middle" className="chart-emoji-label">{d.emoji}</text>
            <text x={cx} y={BASELINE + 48} textAnchor="middle" className="chart-cat-label"
              textLength={Math.min(slotW - 6, 84)} lengthAdjust="spacingAndGlyphs">
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
