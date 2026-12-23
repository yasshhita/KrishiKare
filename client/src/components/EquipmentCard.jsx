import { Link } from 'react-router-dom';
import { rupees } from '../lib/format.js';
import EquipmentDrawing from './EquipmentDrawing.jsx';

export default function EquipmentCard({ machine }) {
  return (
    <article className="card equipment-card">
      <EquipmentDrawing type={machine.type} />
      <div className="card-body">
        <h3><Link to={`/equipment/${machine._id}`}>{machine.name}</Link></h3>
        <p>{machine.spec}</p>
        <p className="muted">{machine.owner.district}, {machine.owner.state}</p>
        <p className="price">{rupees(machine.pricePerDay)} <span>/ day</span></p>
      </div>
    </article>
  );
}
