// src/components/BarChartDiagram.jsx
// Topic-adapted equivalent of the reference module's ShapeSidesDiagram.
// Draws a real bar graph with axis gridlines at every scale-step so a
// learner genuinely has to count squares to read a value — the same
// "no unfair shortcuts" principle used throughout this module's diagrams.
// Bar tops are never numerically labelled on purpose (that's the whole
// point of a reading question!).

const CHART_W = 320;
const CHART_H = 258;
const LEFT_PAD = 42;
const RIGHT_PAD = 12;
const TOP_PAD = 16;
const BASELINE = 180;

export default function BarChartDiagram({ data = [], scale = 5 }) {
  const maxValue = Math.max(...data.map((d) => d.value), scale);
  const steps = Math.ceil(maxValue / scale) + 1;
  const axisMax = steps * scale;
  const plotH = BASELINE - TOP_PAD;
  const plotW = CHART_W - LEFT_PAD - RIGHT_PAD;
  const slotW = plotW / data.length;
  const barW = Math.min(38, slotW * 0.58);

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

  return (
    <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} className="bar-chart-diagram" role="img" aria-label="Bar graph">
      <g>{gridLines}</g>
      <line x1={LEFT_PAD} y1={TOP_PAD - 4} x2={LEFT_PAD} y2={BASELINE} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
      <line x1={LEFT_PAD} y1={BASELINE} x2={CHART_W - RIGHT_PAD} y2={BASELINE} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />

      {data.map((d, i) => {
        const cx = LEFT_PAD + slotW * (i + 0.5);
        const h = (d.value / axisMax) * plotH;
        const barColor = i % 2 === 0 ? '#4A90D9' : '#FF8A50';
        return (
          <g key={d.label}>
            <rect x={cx - barW / 2} y={BASELINE - h} width={barW} height={h} rx="3" fill={barColor} />
            <text x={cx} y={BASELINE + 24} textAnchor="middle" className="chart-emoji-label">{d.emoji}</text>
            <text x={cx} y={BASELINE + 44} textAnchor="middle" className="chart-cat-label"
              textLength={Math.min(slotW - 4, 64)} lengthAdjust="spacingAndGlyphs">
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
