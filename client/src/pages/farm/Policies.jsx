import { useState } from 'react';
import Button from '../../components/Button.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import ErrorNote from '../../components/ErrorNote.jsx';
import Field from '../../components/Field.jsx';
import Loading from '../../components/Loading.jsx';
import Modal from '../../components/Modal.jsx';
import PageHead from '../../components/PageHead.jsx';
import PolicyRow from '../../components/PolicyRow.jsx';
import { api } from '../../lib/api.js';
import { rupees } from '../../lib/format.js';
import { useAction } from '../../lib/useAction.js';
import { useFetch } from '../../lib/useFetch.js';

export default function Policies() {
  const { data, error, previous, reload } = useFetch('/insurance/policies');
  const [claiming, setClaiming] = useState(null);
  const policies = (data ?? previous)?.policies;
  return (
    <>
      <PageHead title="Insurance"><Button to="/insurance">Get a quote</Button></PageHead>
      <ErrorNote error={error} onRetry={reload} />
      {!policies && !error && <Loading />}
      {policies?.length === 0 && <EmptyState title="You have no policies yet"><p>Get a quote to see what cover would cost.</p></EmptyState>}
      <ul className="list">
        {policies?.map((p) => (
          <PolicyRow key={p._id} policy={p}>
            {p.status === 'active' && p.claim.status === 'none' && <Button size="small" onClick={() => setClaiming(p)}>Make a claim</Button>}
          </PolicyRow>
        ))}
      </ul>
      {claiming && <ClaimForm policy={claiming} onClose={() => setClaiming(null)} onSaved={() => { setClaiming(null); reload(); }} />}
    </>
  );
}

function ClaimForm({ policy, onClose, onSaved }) {
  const { run, busy, error } = useAction();
  const [reason, setReason] = useState('');
  const [lossPercent, setLoss] = useState('30');
  const amount = Math.round((policy.sumInsured * Number(lossPercent)) / 100);

  async function send(event) {
    event.preventDefault();
    const sent = await run(() => api(`/insurance/policies/${policy._id}/claim`, { method: 'POST', body: { reason, lossPercent } }), { success: 'Claim sent', inline: true });
    if (sent) onSaved();
  }
  return (
    <Modal title={`Claim for ${policy.crop}`} onClose={onClose}>
      <form className="form" onSubmit={send}>
        <Field as="textarea" label="What happened?" rows="4" required minLength="10" maxLength="400" value={reason} onChange={(e) => setReason(e.target.value)} error={error?.fields?.reason} />
        <Field label="Share of the crop lost (%)" type="number" min="1" max="100" required value={lossPercent} onChange={(e) => setLoss(e.target.value)} error={error?.fields?.lossPercent} />
        <p>You are claiming <strong>{rupees(amount)}</strong> of the {rupees(policy.sumInsured)} insured.</p>
        <ErrorNote error={error} />
        <Button type="submit" busy={busy}>Send claim</Button>
      </form>
    </Modal>
  );
}
