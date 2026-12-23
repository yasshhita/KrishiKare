import Button from '../../components/Button.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import ErrorNote from '../../components/ErrorNote.jsx';
import Loading from '../../components/Loading.jsx';
import PageHead from '../../components/PageHead.jsx';
import PolicyRow from '../../components/PolicyRow.jsx';
import { api } from '../../lib/api.js';
import { useAction } from '../../lib/useAction.js';
import { useFetch } from '../../lib/useFetch.js';

export default function AdminPolicies() {
  const { data, error, previous, reload } = useFetch('/admin/policies');
  const { run, busy } = useAction();
  const policies = (data ?? previous)?.policies;

  async function decide(path, status, success) {
    await run(() => api(`/admin/policies/${path}`, { method: 'PATCH', body: { status } }), { success });
    reload();
  }
  if (error) return <ErrorNote error={error} onRetry={reload} />;
  if (!policies) return <Loading />;

  const waiting = policies.filter((p) => p.status === 'pending' || p.claim.status === 'submitted');
  const decided = policies.filter((p) => !waiting.includes(p));
  return (
    <>
      <PageHead title="Insurance" />
      <h2>Waiting for a decision</h2>
      {waiting.length === 0 && <EmptyState title="All caught up"><p>New applications and claims will appear here.</p></EmptyState>}
      <ul className="list">
        {waiting.map((p) => (
          <PolicyRow key={p._id} policy={p} showFarmer>
            {p.status === 'pending' ? (
              <>
                <Button size="small" look="quiet" busy={busy} onClick={() => decide(p._id, 'rejected', 'Application rejected')}>Reject</Button>
                <Button size="small" busy={busy} onClick={() => decide(p._id, 'active', 'Policy approved')}>Approve policy</Button>
              </>
            ) : (
              <>
                <Button size="small" look="quiet" busy={busy} onClick={() => decide(`${p._id}/claim`, 'rejected', 'Claim rejected')}>Reject</Button>
                <Button size="small" busy={busy} onClick={() => decide(`${p._id}/claim`, 'approved', 'Claim approved')}>Approve claim</Button>
              </>
            )}
          </PolicyRow>
        ))}
      </ul>
      <h2>Decided</h2>
      <ul className="list">{decided.map((p) => <PolicyRow key={p._id} policy={p} showFarmer />)}</ul>
    </>
  );
}
