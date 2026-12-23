import { Search } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button.jsx';
import DemoLogins from '../components/DemoLogins.jsx';
import EquipmentCard from '../components/EquipmentCard.jsx';
import ErrorNote from '../components/ErrorNote.jsx';
import Loading from '../components/Loading.jsx';
import ProductCard from '../components/ProductCard.jsx';
import QuoteForm from '../components/QuoteForm.jsx';
import RateBoard from '../components/RateBoard.jsx';
import { useAuth } from '../lib/auth.jsx';
import { CATEGORIES } from '../lib/options.js';
import { useFetch } from '../lib/useFetch.js';

export default function Home() {
  const navigate = useNavigate();
  const { user, ready } = useAuth();
  const [text, setText] = useState('');
  const [planId, setPlanId] = useState('rabi');
  const products = useFetch('/products?sort=rating');
  const machines = useFetch('/equipment');
  const insurance = useFetch('/insurance/plans');

  function search(event) {
    event.preventDefault();
    navigate(text.trim() ? `/market?q=${encodeURIComponent(text.trim())}` : '/market');
  }

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="hero-text">
            <h1>Buy from the farmer who grew it</h1>
            <p>Fresh produce at the farmer’s own price, tractors by the day, and cover for the crop in the ground.</p>
            <form className="search" role="search" onSubmit={search}>
              <Search size={22} aria-hidden="true" />
              <input type="search" aria-label="Search produce or place" placeholder="Try tomato or Nashik" value={text} onChange={(e) => setText(e.target.value)} />
              <Button type="submit">Search</Button>
            </form>
            <div className="hero-produce" aria-hidden="true">
              {['chilli', 'mango', 'corn', 'brinjal', 'tomato', 'coconut'].map((name) => <img key={name} src={`/produce/${name}.png`} alt="" width="256" height="256" />)}
            </div>
          </div>
          <RateBoard />
        </div>
      </section>

      {ready && !user && (
        <section className="demo-strip">
          <div className="wrap">
            <div>
              <h2>Look around as…</h2>
              <p>Sample accounts, no sign-up needed.</p>
            </div>
            <DemoLogins />
          </div>
        </section>
      )}

      <section className="section wrap">
        <div className="section-head"><h2>From the market</h2><Link to="/market">See all produce</Link></div>
        <ul className="categories">
          {CATEGORIES.map((c) => (
            <li key={c.id}><Link to={`/market?category=${c.id}`}><img src={`/produce/${c.image}.png`} alt="" width="40" height="40" /> {c.name}</Link></li>
          ))}
        </ul>
        <ErrorNote error={products.error} onRetry={products.reload} />
        {products.data ? <div className="grid">{products.data.items.slice(0, 8).map((p) => <ProductCard key={p._id} product={p} />)}</div> : !products.error && <Loading />}
      </section>

      <section className="section machines">
        <div className="wrap">
          <div className="section-head"><h2>Machines, rented by the day</h2><Link to="/equipment">See all machines</Link></div>
          <ErrorNote error={machines.error} onRetry={machines.reload} />
          {machines.data && <div className="grid grid-wide">{['tractor', 'harvester', 'drone'].map((type) => machines.data.items.find((m) => m.type === type)).filter(Boolean).map((m) => <EquipmentCard key={m._id} machine={m} />)}</div>}
        </div>
      </section>

      <section className="section wrap insure">
        <div>
          <h2>What would it cost to insure your crop?</h2>
          <p>Farmers pay 1.5% to 5% of the insured sum, the same share as under the government’s PMFBY scheme.</p>
        </div>
        <ErrorNote error={insurance.error} onRetry={insurance.reload} />
        {insurance.data && (
          <QuoteForm plans={insurance.data.plans} planId={planId} onPlanChange={setPlanId}>
            {() => <Button to="/insurance">Compare plans</Button>}
          </QuoteForm>
        )}
      </section>
    </>
  );
}
