import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import PayPanel from '../components/PayPanel.jsx';
import { api } from '../lib/api.js';
import { PAY_COLOR, PAY_LABEL, STATUS_COLOR, STATUS_LABEL, inr, when } from '../lib/format.js';
import { rememberOrder, syncOrders } from '../lib/history.js';

const STEPS = ['PLACED', 'READY', 'COLLECTED'];

export default function OrderPage() {
  const { code } = useParams();
  const [order, setOrder] = useState(null);
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState('');

  const apply = useCallback((o) => { setOrder(o); syncOrders([o]); }, []);

  useEffect(() => {
    let alive = true;
    const load = () => api.order(code).then((o) => alive && apply(o)).catch((e) => alive && setError(e.message));
    load();
    api.settings().then((s) => alive && setSettings(s)).catch(() => {});
    const t = setInterval(load, 15000); // status refreshes by itself
    return () => { alive = false; clearInterval(t); };
  }, [code, apply]);

  // Opened from another phone/browser? Remember it here too.
  useEffect(() => { if (order) rememberOrder(order); }, [order?.code]); // eslint-disable-line

  if (error) return <div className="card p-8 text-center max-w-md mx-auto"><h1 className="text-2xl">{error}</h1><Link to="/" className="btn btn-green mt-4">Back to shop</Link></div>;
  if (!order) return <p className="text-center font-display text-xl">Loading your order…</p>;

  const idx = STEPS.indexOf(order.status);
  const showPay = settings?.upiId && order.paymentStatus !== 'CONFIRMED' && order.status !== 'CANCELLED' && order.status !== 'COLLECTED';

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <section className="card overflow-hidden">
        <div className="bg-sun border-b-[2.5px] border-ink p-5 text-center">
          <p className="font-bold">Your pickup code</p>
          <p className="font-display font-bold text-5xl tracking-wider my-1" aria-label={`Pickup code ${order.code.split('').join(' ')}`}>{order.code}</p>
          <p className="font-semibold text-brown">Tell this at the counter · {when(order.createdAt)}</p>
        </div>
        <div className="p-5">
          <div className="flex flex-wrap gap-2 mb-4">
            <span className={`badge ${STATUS_COLOR[order.status]}`}>{STATUS_LABEL[order.status]}</span>
            <span className={`badge ${PAY_COLOR[order.paymentStatus]}`}>{PAY_LABEL[order.paymentStatus]}</span>
          </div>
          {order.status !== 'CANCELLED' && (
            <ol className="flex items-center mb-5" aria-label="Order progress">
              {STEPS.map((s, i) => (
                <li key={s} className="flex items-center flex-1 last:flex-none">
                  <span className={`tile w-9 h-9 rounded-full font-display font-bold ${i <= idx ? 'bg-mint' : 'bg-cream'}`}>{i <= idx ? <Check size={18} strokeWidth={3} /> : i + 1}</span>
                  <span className="ml-2 text-sm font-bold hidden sm:inline">{STATUS_LABEL[s]}</span>
                  {i < STEPS.length - 1 && <span className="flex-1 h-0.5 bg-ink mx-2" aria-hidden="true" />}
                </li>
              ))}
            </ol>
          )}
          <ul className="divide-y-2 divide-ink/15">
            {order.lines.map((l, i) => (
              <li key={i} className="flex justify-between gap-3 py-2 font-semibold">
                <span>{l.qty} × {l.name} <span className="text-brown">({l.unitSize})</span></span>
                <span className="font-display font-bold">{inr(l.price * l.qty)}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t-[2.5px] border-ink mt-2 pt-3 font-display font-bold text-xl"><span>Total</span><span>{inr(order.total)}</span></p>
        </div>
      </section>

      {showPay && <PayPanel order={order} settings={settings} onChanged={apply} />}
      {order.paymentStatus === 'PENDING' && !settings?.upiId && order.status !== 'CANCELLED' && (
        <p className="card p-4 font-bold bg-cream">Pay {inr(order.total)} at the counter when you pick up.</p>
      )}
      <Link to="/" className="btn btn-green w-full">Keep shopping</Link>
    </div>
  );
}
