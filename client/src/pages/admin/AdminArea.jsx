import { ChartColumn, ShieldCheck, Users as UsersIcon, Wheat } from 'lucide-react';
import { Route, Routes } from 'react-router-dom';
import SideTabs from '../../components/SideTabs.jsx';
import NotFound from '../NotFound.jsx';
import AdminOverview from './AdminOverview.jsx';
import AdminPolicies from './AdminPolicies.jsx';
import AdminProducts from './AdminProducts.jsx';
import AdminUsers from './AdminUsers.jsx';

const TABS = [
  { path: 'overview', name: 'Overview', icon: ChartColumn },
  { path: 'insurance', name: 'Insurance', icon: ShieldCheck },
  { path: 'listings', name: 'Listings', icon: Wheat },
  { path: 'users', name: 'Users', icon: UsersIcon },
];

export default function AdminArea() {
  return (
    <div className="wrap page area">
      <SideTabs base="/admin" tabs={TABS} label="Admin" />
      <div className="area-main">
        <Routes>
          <Route path="overview" element={<AdminOverview />} />
          <Route path="insurance" element={<AdminPolicies />} />
          <Route path="listings" element={<AdminProducts />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </div>
  );
}
