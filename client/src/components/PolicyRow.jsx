import { rupees } from '../lib/format.js';
import StatusTag from './StatusTag.jsx';

export default function PolicyRow({ policy, showFarmer, children }) {
  const { claim } = policy;
  return (
    <li>
      <div>
        <h3>{policy.crop}, {policy.acres} {policy.acres === 1 ? 'acre' : 'acres'}</h3>
        <p className="muted">{showFarmer && `${policy.farmerName}, `}{policy.planName}, {policy.number}</p>
        <p>Pays {rupees(policy.premium)}, insured for {rupees(policy.sumInsured)}</p>
        {claim.status !== 'none' && <p className="claim"><strong>Claim for {rupees(claim.amount)}</strong> ({claim.lossPercent}% lost). {claim.reason}</p>}
      </div>
      <div className="tags">
        <StatusTag status={policy.status} />
        {claim.status !== 'none' && <StatusTag status={claim.status} label={`Claim ${claim.status}`} />}
      </div>
      <div className="actions">{children}</div>
    </li>
  );
}
