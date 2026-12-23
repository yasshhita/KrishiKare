import { capital } from '../lib/format.js';

const TONES = {
  placed: 'waiting', requested: 'waiting', pending: 'waiting', submitted: 'waiting',
  confirmed: 'moving', shipped: 'moving',
  delivered: 'good', approved: 'good', active: 'good', listed: 'good',
  returned: 'quiet', hidden: 'quiet',
  cancelled: 'bad', declined: 'bad', rejected: 'bad', suspended: 'bad',
};

export default function StatusTag({ status, label }) {
  return <span className={`tag tag-${TONES[status] ?? 'quiet'}`}>{label ?? capital(status)}</span>;
}
