import { useId } from 'react';
import { rupees, shortRupees } from '../lib/format.js';

// Rounds the top of the scale up to a tidy number such as 20,000 or 50,000.
function niceMax(value) {
  if (value <= 0) return 100;
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 4, 5, 8, 10].map((m) => m * power).find((m) => m >= value);
}

// direction="columns" suits months, direction="rows" suits a ranking of names.
export default function BarChart({ title, data, direction = 'columns' }) {
  const id = useId();
  const largest = Math.max(0, ...data.map((d) => d.value));
  const max = direction === 'columns' ? niceMax(largest) : largest || 1;

  return (
    <figure className="chart" aria-labelledby={id}>
      <figcaption id={id}>{title}</figcaption>
      {largest === 0 ? (
        <p className="chart-empty">Sales will show up here after the first order.</p>
      ) : direction === 'columns' ? (
        <div className="columns" aria-hidden="true">
          {[1, 0.5, 0].map((step) => (
            <span key={step} className="gridline" style={{ '--at': step }}><i>{shortRupees(max * step)}</i></span>
          ))}
          <div className="columns-plot">
            {data.map((d) => (
              <div key={d.label} className="column">
                <span className="column-bar" style={{ '--size': d.value / max }} />
                <span className="tip">{d.label}: {rupees(d.value)}</span>
                <span className="column-label">{d.label}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <ul className="rows" aria-hidden="true">
          {data.map((d) => (
            <li key={d.label}>
              <span>{d.label}</span>
              <span className="row-value">{rupees(d.value)}</span>
              <span className="row-bar" style={{ '--size': d.value / max }} />
            </li>
          ))}
        </ul>
      )}
      {/* The same numbers as a table, for screen readers. */}
      <table className="visually-hidden">
        <tbody>{data.map((d) => <tr key={d.label}><th scope="row">{d.label}</th><td>{rupees(d.value)}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}
