import { ChartColumn, ClipboardList, ShieldCheck, Tractor, CalendarDays, Wheat } from 'lucide-react';
import { Route, Routes } from 'react-router-dom';
import SideTabs from '../../components/SideTabs.jsx';
import NotFound from '../NotFound.jsx';
import Overview from './Overview.jsx';
import Produce from './Produce.jsx';
import Sales from './Sales.jsx';
import Machines from './Machines.jsx';
import Rentals from './Rentals.jsx';
import Policies from './Policies.jsx';

const TABS = [
  { path: 'overview', name: 'Overview', icon: ChartColumn },
  { path: 'orders', name: 'Orders', icon: ClipboardList },
  { path: 'produce', name: 'My produce', icon: Wheat },
  { path: 'machines', name: 'My machines', icon: Tractor },
  { path: 'rentals', name: 'Rentals', icon: CalendarDays },
  { path: 'insurance', name: 'Insurance', icon: ShieldCheck },
];

export default function FarmArea() {
  return (
    <div className="wrap page area">
      <SideTabs base="/farm" tabs={TABS} label="My farm" />
      <div className="area-main">
        <Routes>
          <Route path="overview" element={<Overview />} />
          <Route path="orders" element={<Sales />} />
          <Route path="produce" element={<Produce />} />
          <Route path="machines" element={<Machines />} />
          <Route path="rentals" element={<Rentals />} />
          <Route path="insurance" element={<Policies />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </div>
  );
}
