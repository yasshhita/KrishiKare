import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorNote from '../components/ErrorNote.jsx';
import Loading from '../components/Loading.jsx';
import PageHead from '../components/PageHead.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { CATEGORIES } from '../lib/options.js';
import { useFetch } from '../lib/useFetch.js';

export default function Market() {
  // Filters live in the web address, so a filtered page can be shared or bookmarked.
  const [params, setParams] = useSearchParams();
  const search = params.get('q') ?? '';
  const [text, setText] = useState(search);
  useEffect(() => setText(search), [search]);
  const { data, error, previous, reload } = useFetch(`/products?${params}`);
  const shown = data ?? (error ? null : previous); // keep old results visible while new ones load

  function change(name, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    if (name !== 'page') next.delete('page');
    setParams(next);
    if (name === 'page') window.scrollTo(0, 0);
  }

  const category = params.get('category') ?? '';
  return (
    <div className="wrap page">
      <PageHead title="Market">
        <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); change('q', text.trim()); }}>
          <Search size={20} aria-hidden="true" />
          <input type="search" aria-label="Search produce or place" placeholder="Produce or place" value={text} onChange={(e) => setText(e.target.value)} />
          <Button type="submit" size="small">Search</Button>
        </form>
      </PageHead>

      <div className="filters">
        <div className="chips" role="group" aria-label="Category">
          {[{ id: '', name: 'All' }, ...CATEGORIES].map((c) => (
            <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => change('category', c.id)}>{c.name}</button>
          ))}
        </div>
        <label className="check">
          <input type="checkbox" checked={params.get('organic') === 'true'} onChange={(e) => change('organic', e.target.checked ? 'true' : '')} /> Organic only
        </label>
        <select aria-label="Sort by" value={params.get('sort') ?? 'newest'} onChange={(e) => change('sort', e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="cheapest">Lowest price</option>
          <option value="priciest">Highest price</option>
          <option value="rating">Best rated</option>
        </select>
      </div>

      <ErrorNote error={error} onRetry={reload} />
      {!shown && !error && <Loading />}
      {shown?.items.length === 0 && (
        <EmptyState title="Nothing matches those filters">
          <Button look="quiet" onClick={() => setParams({})}>Clear filters</Button>
        </EmptyState>
      )}
      {shown?.items.length > 0 && (
        <>
          <p className="muted result-count" role="status">{shown.total} {shown.total === 1 ? 'listing' : 'listings'}</p>
          <div className={`grid ${data ? '' : 'stale'}`}>{shown.items.map((p) => <ProductCard key={p._id} product={p} />)}</div>
          {shown.pages > 1 && (
            <nav className="pager" aria-label="Pages">
              <Button look="quiet" disabled={shown.page <= 1} onClick={() => change('page', String(shown.page - 1))}>Previous</Button>
              <span>Page {shown.page} of {shown.pages}</span>
              <Button look="quiet" disabled={shown.page >= shown.pages} onClick={() => change('page', String(shown.page + 1))}>Next</Button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
