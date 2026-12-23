import { Link } from 'react-router-dom';
import { capital, rupees } from '../lib/format.js';
import { useFetch } from '../lib/useFetch.js';
import ErrorNote from './ErrorNote.jsx';

// Like the painted rate board at a mandi, worked out from the live listings.
export default function RateBoard() {
  const { data, error, reload } = useFetch('/products/rates');
  return (
    <section className="board" aria-labelledby="board-title">
      <header>
        <h2 id="board-title">Rates on KrishiKare now</h2>
        <span lang="hi">आज का भाव</span>
      </header>
      {error && <ErrorNote error={error} onRetry={reload} />}
      <table>
        <thead><tr><th scope="col">Crop</th><th scope="col">Range</th><th scope="col">Average</th></tr></thead>
        <tbody>
          {data?.rates.slice(0, 6).map((r) => (
            <tr key={`${r.crop}-${r.unit}`}>
              <th scope="row">
                <Link to={`/market?q=${r.crop}`}>
                  <img src={`/produce/${r.crop}.png`} alt="" width="36" height="36" /> {capital(r.crop)}
                </Link>
              </th>
              <td>{r.low === r.high ? rupees(r.low) : `${rupees(r.low)} to ${rupees(r.high)}`}</td>
              <td><strong>{rupees(r.average)}</strong> / {r.unit}</td>
            </tr>
          )) ?? (!error && Array.from({ length: 6 }, (_, i) => <tr key={i} className="placeholder"><td colSpan="3">&nbsp;</td></tr>))}
        </tbody>
      </table>
    </section>
  );
}
