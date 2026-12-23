import { Check } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button.jsx';
import ErrorNote from '../components/ErrorNote.jsx';
import Loading from '../components/Loading.jsx';
import PageHead from '../components/PageHead.jsx';
import QuoteForm from '../components/QuoteForm.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { rupees } from '../lib/format.js';
import { useAction } from '../lib/useAction.js';
import { useFetch } from '../lib/useFetch.js';

export default function Insurance() {
  const { data, error, reload } = useFetch('/insurance/plans');
  const { user } = useAuth();
  const navigate = useNavigate();
  const { run, busy } = useAction();
  const [planId, setPlanId] = useState('rabi');

  async function apply({ plan, crop, acres }) {
    const done = await run(() => api('/insurance/policies', { method: 'POST', body: { plan, crop, acres } }), { success: 'Application sent' });
    if (done) navigate('/farm/insurance');
  }

  return (
    <div className="wrap page">
      <PageHead title="Crop insurance"><p>Pay a small share before the season. If the crop fails, claim for the part you lost.</p></PageHead>
      <ErrorNote error={error} onRetry={reload} />
      {!data && !error && <Loading />}
      {data && (
        <>
          <div className="plans" role="group" aria-label="Plans">
            {data.plans.map((plan) => (
              <button key={plan.id} type="button" className="plan" aria-pressed={plan.id === planId} onClick={() => setPlanId(plan.id)}>
                <span className="plan-name">{plan.name}</span>
                <span className="plan-rate">{plan.rate * 100}%</span>
                <span>of the insured sum. {plan.season}.</span>
                <span className="plan-covers">{plan.covers.map((c) => <span key={c}><Check size={18} aria-hidden="true" /> {c}</span>)}</span>
                <span className="muted">{plan.crops.join(', ')}. Up to {rupees(plan.sumPerAcre)} an acre.</span>
              </button>
            ))}
          </div>
          <section className="insure insure-panel">
            <div>
              <h2>Your price</h2>
              <p>An admin checks each application. Once the policy is active you can make one claim from My farm.</p>
              <p className="muted">Sample plans for a portfolio project, not real insurance.</p>
            </div>
            <QuoteForm plans={data.plans} planId={planId} onPlanChange={setPlanId}>
              {(quote) =>
                user?.role === 'farmer' ? <Button busy={busy || !quote} onClick={() => apply(quote)}>Apply for this policy</Button>
                : user ? <p className="muted">Farmer accounts can apply for a policy.</p>
                : <Button to="/login" state={{ from: '/insurance' }}>Log in as a farmer to apply</Button>
              }
            </QuoteForm>
          </section>
        </>
      )}
    </div>
  );
}
