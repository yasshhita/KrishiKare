import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { rupees } from '../lib/format.js';
import ErrorNote from './ErrorNote.jsx';
import Field from './Field.jsx';

// The price updates as you type. The server does the sums, so the website
// and the final policy can never disagree.
export default function QuoteForm({ plans, planId, onPlanChange, children }) {
  const plan = plans.find((p) => p.id === planId);
  const [crop, setCrop] = useState('');
  const [acres, setAcres] = useState('5');
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState(null);
  const chosenCrop = plan.crops.includes(crop) ? crop : plan.crops[0];

  useEffect(() => {
    let current = true;
    const timer = setTimeout(() => {
      api('/insurance/quote', { method: 'POST', body: { plan: planId, crop: chosenCrop, acres } })
        .then((data) => { if (current) { setQuote(data.quote); setError(null); } })
        .catch((problem) => { if (current) { setQuote(null); setError(problem); } });
    }, 200); // wait for a pause in typing
    return () => { current = false; clearTimeout(timer); };
  }, [planId, chosenCrop, acres]);

  return (
    <div className="quote">
      <div className="quote-fields">
        <Field as="select" label="Plan" value={planId} onChange={(e) => onPlanChange(e.target.value)}>
          {plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Field>
        <Field as="select" label="Crop" value={chosenCrop} onChange={(e) => setCrop(e.target.value)}>
          {plan.crops.map((c) => <option key={c}>{c}</option>)}
        </Field>
        <Field label="Land in acres" type="number" min="0.5" max="100" step="0.5" value={acres} onChange={(e) => setAcres(e.target.value)} error={error?.fields?.acres} />
      </div>
      {error && !error.fields?.acres && <ErrorNote error={error} />}
      <dl className="quote-result" aria-live="polite">
        <div><dt>You pay</dt><dd>{quote ? rupees(quote.premium) : '–'}</dd></div>
        <div><dt>Crop insured for</dt><dd>{quote ? rupees(quote.sumInsured) : '–'}</dd></div>
      </dl>
      {children?.(quote)}
    </div>
  );
}
