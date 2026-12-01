import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingBasket, Clock, Hand, ListChecks } from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import { useCart } from '../context/CartContext.jsx';
import { api } from '../lib/api.js';
import { inr } from '../lib/format.js';

const PERKS = [
  [ListChecks, 'bg-mint', 'Pick everything from home'],
  [Clock, 'bg-lilac', 'We pack it while you walk over'],
  [Hand, 'bg-tangerine', 'Grab the bag, pay, go'],
];

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const { items, add, setQty, count, total } = useCart();

  useEffect(() => {
    api.products().then(setProducts).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const m = new Map();
    products.forEach((p) => m.set(p.category, (m.get(p.category) || 0) + 1));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [products]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return products.filter((p) => (cat === 'All' || p.category === cat) &&
      (!s || p.name.toLowerCase().includes(s) || p.category.toLowerCase().includes(s)));
  }, [products, q, cat]);

  const qtyOf = (id) => items.find((i) => i.id === id)?.qty || 0;

  return (
    <>
      <section className="card overflow-hidden grid md:grid-cols-2 mb-6">
        <div className="bg-sun p-6 md:border-r-[2.5px] border-ink">
          <h1 className="text-3xl sm:text-4xl leading-tight">Fill your basket at home.<br />Walk in. Walk out.</h1>
          <ul className="mt-5 space-y-3">
            {PERKS.map(([Icon, color, text]) => (
              <li key={text} className="flex items-center gap-3 font-bold">
                <span className={`tile w-11 h-11 ${color}`}><Icon size={22} strokeWidth={2.5} /></span>{text}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col">
          <div className="bg-tangerine border-b-[2.5px] border-ink px-5 py-3"><h2 className="text-xl">What do you need today?</h2></div>
          <div className="p-5 flex-1 flex flex-col justify-center gap-2">
            <label htmlFor="search" className="label">Search {products.length || ''} items</label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-brown" size={20} />
              <input id="search" className="input pl-12" placeholder="Rice, soap, notebook…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>
        </div>
      </section>

      <div className="flex gap-2 overflow-x-auto pb-3 -mx-1 px-1" role="group" aria-label="Categories">
        <button className={`chip ${cat === 'All' ? 'chip-on' : ''}`} aria-pressed={cat === 'All'} onClick={() => setCat('All')}>All</button>
        {categories.map(([c, n]) => (
          <button key={c} className={`chip ${cat === c ? 'chip-on' : ''}`} aria-pressed={cat === c} onClick={() => setCat(c)}>
            {c} <span className="text-brown">{n}</span>
          </button>
        ))}
      </div>

      {loading && <p className="text-center font-display text-xl py-10">Loading the shelves…</p>}
      {error && <p role="alert" className="card p-5 bg-berry font-bold">{error}</p>}
      {!loading && !error && shown.length === 0 && (
        <p className="card p-8 text-center font-display text-xl">Nothing matches “{q}”. Try another word.</p>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mt-3">
        {shown.map((p) => <ProductCard key={p.id} product={p} qty={qtyOf(p.id)} onAdd={add} onQty={setQty} />)}
      </div>

      {count > 0 && (
        <Link to="/cart" className="btn btn-green fixed bottom-4 left-1/2 -translate-x-1/2 z-20 !px-6 !py-3 text-lg shadow-pop">
          <ShoppingBasket size={22} /> {count} {count === 1 ? 'item' : 'items'} · {inr(total)} · View basket
        </Link>
      )}
    </>
  );
}
