import { useCallback, useEffect, useMemo, useState } from 'react';
import { Phone } from 'lucide-react';
import { api } from '../../lib/api.js';
import { PAY_COLOR, PAY_LABEL, STATUS_COLOR, STATUS_LABEL, inr, when } from '../../lib/format.js';

const FILTERS = [['active', 'To prepare'], ['READY', 'Ready'], ['COLLECTED', 'Collected'], ['CANCELLED', 'Cancelled'], ['all', 'All']];

export default function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('active');
  const [error, setError] = useState('');

  const load = useCallback(() => api.adminOrders().then(setOrders).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); const t = setInterval(load, 20000); return () => clearInterval(t); }, [load]);

  const replace = (o) => setOrders((cur) => cur.map((x) => (x.id === o.id ? o : x)));
  const act = (fn) => fn().then(replace).catch((e) => setError(e.message));

  const shown = useMemo(() => orders.filter((o) =>
    filter === 'all' ? true : filter === 'active' ? o.status === 'PLACED' : o.status === filter), [orders, filter]);
  const count = (s) => orders.filter((o) => o.status === s).length;

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[['To prepare', count('PLACED'), 'bg-sun'], ['Ready', count('READY'), 'bg-mint'], ['Collected', count('COLLECTED'), 'bg-lilac']].map(([l, n, c]) => (
          <div key={l} className={`card !rounded-2xl !shadow-popsm p-3 text-center ${c}`}>
            <p className="font-display font-bold text-3xl">{n}</p><p className="font-bold text-sm">{l}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-3" role="group" aria-label="Filter orders">
        {FILTERS.map(([id, label]) => (
          <button key={id} className={`chip ${filter === id ? 'chip-on' : ''}`} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
        ))}
      </div>
      {error && <p role="alert" className="card p-3 bg-berry font-bold mb-3">{error}</p>}
      {shown.length === 0 && <p className="card p-8 text-center font-display text-xl">No orders here.</p>}

      <ul className="grid md:grid-cols-2 gap-4">
        {shown.map((o) => (
          <li key={o.id} className="card p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-display font-bold text-2xl leading-none">{o.code}</p>
                <p className="text-sm font-semibold text-brown">{when(o.createdAt)}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className={`badge ${STATUS_COLOR[o.status]}`}>{STATUS_LABEL[o.status]}</span>
                <span className={`badge ${PAY_COLOR[o.paymentStatus]}`}>{o.paymentMethod === 'UPI' ? 'UPI · ' : 'At shop · '}{PAY_LABEL[o.paymentStatus]}</span>
              </div>
            </div>
            <p className="font-bold flex flex-wrap items-center gap-x-3">
              {o.customerName}
              <a className="inline-flex items-center gap-1 underline" href={`tel:${o.phone}`}><Phone size={14} />{o.phone}</a>
            </p>
            <ul className="text-sm font-semibold bg-white/60 border-2 border-ink/20 rounded-xl p-3 space-y-1">
              {o.lines.map((l, i) => <li key={i} className="flex justify-between gap-2"><span>{l.qty} × {l.name} <span className="text-brown">({l.unitSize})</span></span><span>{inr(l.price * l.qty)}</span></li>)}
            </ul>
            {o.note && <p className="text-sm font-bold">📝 {o.note}</p>}
            {o.utr && <p className="text-sm font-bold">UPI ref: {o.utr}</p>}
            <p className="font-display font-bold text-xl">Total {inr(o.total)}</p>
            <div className="flex flex-wrap gap-2">
              {o.status === 'PLACED' && <button className="btn btn-sm btn-green" onClick={() => act(() => api.setStatus(o.id, 'READY'))}>Mark ready</button>}
              {o.status === 'READY' && <button className="btn btn-sm btn-green" onClick={() => act(() => api.setStatus(o.id, 'COLLECTED'))}>Mark collected</button>}
              {(o.status === 'PLACED' || o.status === 'READY') && <button className="btn btn-sm btn-red" onClick={() => confirm(`Cancel ${o.code}?`) && act(() => api.setStatus(o.id, 'CANCELLED'))}>Cancel</button>}
              {o.status === 'CANCELLED' && <button className="btn btn-sm" onClick={() => act(() => api.setStatus(o.id, 'PLACED'))}>Reopen</button>}
              {o.paymentStatus !== 'CONFIRMED' && o.status !== 'CANCELLED' && <button className="btn btn-sm btn-yellow" onClick={() => act(() => api.setPayment(o.id, 'CONFIRMED'))}>Confirm payment received</button>}
              {o.paymentStatus === 'CONFIRMED' && <button className="btn btn-sm" onClick={() => act(() => api.setPayment(o.id, 'PENDING'))}>Undo paid</button>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
