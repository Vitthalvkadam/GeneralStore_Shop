import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { api } from '../lib/api.js';
import { STATUS_COLOR, STATUS_LABEL, inr, when } from '../lib/format.js';
import { clearHistory, getHistory, syncOrders } from '../lib/history.js';

export default function MyOrders() {
  const [orders, setOrders] = useState(getHistory);

  // Pull fresh statuses for the codes saved in this browser.
  useEffect(() => {
    const codes = getHistory().map((o) => o.code).slice(0, 50);
    if (!codes.length) return;
    api.ordersByCodes(codes).then((fresh) => setOrders(syncOrders(fresh))).catch(() => {});
  }, []);

  if (!orders.length) {
    return (
      <div className="card p-8 text-center max-w-md mx-auto">
        <h1 className="text-3xl">No orders yet</h1>
        <p className="font-semibold text-brown mt-1">Orders you place on this device show up here.</p>
        <Link to="/" className="btn btn-green mt-5">Start shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-3xl">My orders</h1>
        <button className="btn btn-sm" onClick={() => { if (confirm('Clear order history on this device?')) { clearHistory(); setOrders([]); } }}>
          <Trash2 size={16} /> Clear
        </button>
      </div>
      <p className="font-semibold text-brown mb-4">Saved only in this browser. Clearing site data removes it.</p>
      <ul className="space-y-4">
        {orders.map((o) => (
          <li key={o.code}>
            <Link to={`/order/${o.code}`} className="card block p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-xl">{o.code}</span>
                <span className={`badge ${STATUS_COLOR[o.status]}`}>{STATUS_LABEL[o.status]}</span>
              </div>
              <p className="text-sm font-semibold text-brown">{when(o.createdAt)}</p>
              <p className="mt-2 font-semibold">{o.lines.slice(0, 3).map((l) => `${l.qty}× ${l.name}`).join(', ')}{o.lines.length > 3 ? ` +${o.lines.length - 3} more` : ''}</p>
              <p className="mt-1 font-display font-bold text-lg">{inr(o.total)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
