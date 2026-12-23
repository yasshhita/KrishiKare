import Button from '../../components/Button.jsx';
import ErrorNote from '../../components/ErrorNote.jsx';
import Loading from '../../components/Loading.jsx';
import PageHead from '../../components/PageHead.jsx';
import StatusTag from '../../components/StatusTag.jsx';
import { api } from '../../lib/api.js';
import { capital, date } from '../../lib/format.js';
import { useAction } from '../../lib/useAction.js';
import { useFetch } from '../../lib/useFetch.js';

export default function AdminUsers() {
  const { data, error, previous, reload } = useFetch('/admin/users');
  const { run, busy } = useAction();
  const users = (data ?? previous)?.users;

  async function setSuspended(id, suspended) {
    await run(() => api(`/admin/users/${id}`, { method: 'PATCH', body: { suspended } }), { success: suspended ? 'Account suspended' : 'Account restored' });
    reload();
  }
  if (error) return <ErrorNote error={error} onRetry={reload} />;
  if (!users) return <Loading />;
  return (
    <>
      <PageHead title="Users"><p>A suspended person is logged out at once and can’t log back in.</p></PageHead>
      <ul className="list">
        {users.map((u) => (
          <li key={u._id}>
            <div><h3>{u.name}</h3><p className="muted">{capital(u.role)}, {u.district}. {u.email}. Joined {date(u.createdAt)}</p></div>
            {u.suspended && <StatusTag status="suspended" />}
            <div className="actions">
              {u.role !== 'admin' && !u.isDemo && <Button size="small" look="quiet" busy={busy} onClick={() => setSuspended(u._id, !u.suspended)}>{u.suspended ? 'Restore' : 'Suspend'}</Button>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
