import { useState } from 'react';
import { ClipboardList, LogOut, Package, QrCode } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import OrdersTab from './admin/OrdersTab.jsx';
import ProductsTab from './admin/ProductsTab.jsx';
import SettingsTab from './admin/SettingsTab.jsx';

const TABS = [
  ['orders', 'Orders', ClipboardList],
  ['products', 'Products', Package],
  ['payment', 'Payment & shop', QrCode],
];

export default function AdminDashboard() {
  const { email, logout } = useAuth();
  const [tab, setTab] = useState('orders');

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-3xl">Shop panel</h1>
          <p className="font-semibold text-brown">{email}</p>
        </div>
        <button className="btn btn-sm" onClick={logout}><LogOut size={16} /> Log out</button>
      </div>

      <div role="tablist" aria-label="Shop panel sections" className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {TABS.map(([id, label, Icon]) => (
          <button key={id} role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`panel-${id}`}
            className={`btn ${tab === id ? 'btn-yellow' : ''}`} onClick={() => setTab(id)}>
            <Icon size={18} />{label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'orders' && <OrdersTab />}
        {tab === 'products' && <ProductsTab />}
        {tab === 'payment' && <SettingsTab />}
      </div>
    </div>
  );
}
