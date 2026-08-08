// src/components/DataTableDiagram.jsx
// Topic-adapted equivalent of the reference module's PointsLineDiagram.
// A data table is naturally tabular, so — unlike the other two SVG
// diagrams — this renders as plain, accessible HTML markup.

export default function DataTableDiagram({ rows = [], unit = 'items' }) {
  return (
    <table className="data-table-diagram">
      <thead>
        <tr>
          <th>Category</th>
          <th>{unit.charAt(0).toUpperCase() + unit.slice(1)}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.label}>
            <td><span aria-hidden="true">{r.emoji}</span> {r.label}</td>
            <td>{r.displayValue ?? r.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
