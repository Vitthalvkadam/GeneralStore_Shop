import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QrCode, Store, Trash2 } from 'lucide-react';
import ProductImage from '../components/ProductImage.jsx';
import QtyStepper from '../components/Stepper.jsx';
import { useCart } from '../context/CartContext.jsx';
import { api } from '../lib/api.js';
import { inr } from '../lib/format.js';
import { rememberOrder } from '../lib/history.js';

export default function Cart() {
  const { items, setQty, clear, total, count } = useCart();
  const nav = useNavigate();
  const [settings, setSettings] = useState(null);
  const [f, setF] = useState(() => ({ name: localStorage.getItem('sr_name') || '', phone: localStorage.getItem('sr_phone') || '', note: '' }));
  const [method, setMethod] = useState('AT_SHOP');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { api.settings().then(setSettings).catch(() => {}); }, []);
  const upiOn = !!settings?.upiId;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!/^\d{10}$/.test(f.phone)) return setError('Enter a 10-digit mobile number so the shop can reach you.');
    setBusy(true);
    try {
      const order = await api.createOrder({
        customerName: f.name, phone: f.phone, note: f.note,
        paymentMethod: upiOn ? method : 'AT_SHOP',
        items: items.map((i) => ({ productId: i.id, qty: i.qty })),
      });
      localStorage.setItem('sr_name', f.name);
      localStorage.setItem('sr_phone', f.phone);
      rememberOrder(order);
      clear();
      nav(`/order/${order.code}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="card p-8 text-center max-w-md mx-auto">
        <h1 className="text-3xl">Your basket is empty</h1>
        <p className="font-semibold text-brown mt-1">Add what you need and the shop will have it ready.</p>
        <Link to="/" className="btn btn-green mt-5">Browse items</Link>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-[1fr_380px] gap-6 items-start">
      <section className="card p-4 sm:p-5" aria-labelledby="basket-h">
        <h1 id="basket-h" className="text-2xl mb-3">Your basket ({count})</h1>
        <ul className="divide-y-2 divide-ink/15">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-3 py-3">
              <ProductImage product={i} className="w-16 h-16 rounded-xl border-2 border-ink shrink-0" emojiClass="text-3xl" />
              <div className="flex-1 min-w-0">
                <p className="font-display font-semibold leading-tight">{i.name}</p>
                <p className="text-sm text-brown font-semibold">{i.unitSize} · {inr(i.price)}</p>
              </div>
              <QtyStepper qty={i.qty} onChange={(n) => setQty(i.id, n)} label={i.name} />
              <p className="w-16 text-right font-display font-bold">{inr(i.price * i.qty)}</p>
              <button className="p-2 cursor-pointer" onClick={() => setQty(i.id, 0)} aria-label={`Remove ${i.name}`}><Trash2 size={18} /></button>
            </li>
          ))}
        </ul>
      </section>

      <form onSubmit={submit} className="card overflow-hidden lg:sticky lg:top-24">
        <div className="bg-tangerine border-b-[2.5px] border-ink px-5 py-3"><h2 className="text-xl">Who’s picking up?</h2></div>
        <div className="p-5 space-y-4">
          <div><label className="label" htmlFor="name">Your name</label>
            <input id="name" className="input" required maxLength={60} value={f.name} onChange={set('name')} autoComplete="name" /></div>
          <div><label className="label" htmlFor="phone">Mobile number</label>
            <input id="phone" className="input" required inputMode="numeric" maxLength={10} placeholder="10 digits" value={f.phone}
              onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, '') })} autoComplete="tel" /></div>
          <div><label className="label" htmlFor="note">Note for the shop (optional)</label>
            <input id="note" className="input" maxLength={300} placeholder="e.g. Ripe bananas only" value={f.note} onChange={set('note')} /></div>

          <fieldset>
            <legend className="label">How will you pay?</legend>
            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" aria-pressed={method === 'AT_SHOP' || !upiOn} onClick={() => setMethod('AT_SHOP')}
                className={`btn flex-col !gap-1 !py-3 ${method === 'AT_SHOP' || !upiOn ? 'btn-yellow' : ''}`}><Store size={20} />At the shop</button>
              <button type="button" disabled={!upiOn} aria-pressed={upiOn && method === 'UPI'} onClick={() => setMethod('UPI')}
                className={`btn flex-col !gap-1 !py-3 ${upiOn && method === 'UPI' ? 'btn-yellow' : ''}`}><QrCode size={20} />UPI now</button>
            </div>
            {!upiOn && <p className="text-sm font-semibold text-brown mt-2">UPI isn’t set up by this shop yet.</p>}
          </fieldset>

          <div className="flex items-center justify-between border-t-2 border-ink/15 pt-4">
            <span className="font-display font-semibold text-lg">Total</span>
            <span className="font-display font-bold text-2xl">{inr(total)}</span>
          </div>
          {error && <p role="alert" className="font-bold text-[#B3261E]">{error}</p>}
          <button className="btn btn-green w-full !py-3 text-lg" disabled={busy}>{busy ? 'Placing…' : 'Place order'}</button>
        </div>
      </form>
    </div>
  );
}
