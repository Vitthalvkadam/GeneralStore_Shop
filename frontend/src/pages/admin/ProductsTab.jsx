import { useEffect, useMemo, useState } from 'react';
import { ImagePlus, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import ProductImage from '../../components/ProductImage.jsx';
import { api } from '../../lib/api.js';
import { inr, shrinkImage } from '../../lib/format.js';

function ProductForm({ initial, categories, onSaved, onCancel }) {
  const [f, setF] = useState({ name: initial?.name || '', category: initial?.category || '', unitSize: initial?.unitSize || '', price: initial?.price ?? '' });
  const [file, setFile] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function pick(e) {
    const picked = e.target.files?.[0];
    if (!picked) return;
    if (!picked.type.startsWith('image/')) return setError('Please choose an image file.');
    setError(''); setRemoveImage(false);
    setFile(await shrinkImage(picked));
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    const fd = new FormData();
    fd.append('name', f.name); fd.append('category', f.category); fd.append('unitSize', f.unitSize); fd.append('price', f.price);
    if (file) fd.append('image', file);
    if (removeImage) fd.append('removeImage', 'true');
    try { onSaved(initial ? await api.updateProduct(initial.id, fd) : await api.addProduct(fd), !!initial); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  const current = preview ? { name: f.name || 'Preview', imageUrl: preview, category: f.category }
    : { name: f.name || 'Preview', category: f.category || 'x', imageUrl: removeImage ? null : initial?.imageUrl };

  return (
    <form onSubmit={submit} className="card overflow-hidden mb-6">
      <div className="bg-tangerine border-b-[2.5px] border-ink px-5 py-3 flex items-center justify-between">
        <h2 className="text-xl">{initial ? `Edit ${initial.name}` : 'Add a product'}</h2>
        <button type="button" onClick={onCancel} aria-label="Close form" className="cursor-pointer"><X /></button>
      </div>
      <div className="p-5 grid sm:grid-cols-[180px_1fr] gap-5">
        <div>
          <ProductImage product={current} className="w-full aspect-square rounded-2xl border-[2.5px] border-ink" emojiClass="text-7xl" />
          <label className="btn btn-sm btn-yellow w-full mt-3 cursor-pointer">
            <ImagePlus size={16} /> {current.imageUrl ? 'Change photo' : 'Upload photo'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pick} />
          </label>
          {initial?.imageUrl && !file && (
            <label className="flex items-center gap-2 text-sm font-bold mt-2"><input type="checkbox" checked={removeImage} onChange={(e) => setRemoveImage(e.target.checked)} /> Remove photo</label>
          )}
          <p className="text-xs font-semibold text-brown mt-2">No photo? A picture is drawn automatically.</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 content-start">
          <div className="sm:col-span-2"><label className="label" htmlFor="pn">Product name</label><input id="pn" className="input" required maxLength={120} value={f.name} onChange={set('name')} /></div>
          <div><label className="label" htmlFor="pc">Category</label>
            <input id="pc" className="input" required maxLength={80} list="cats" value={f.category} onChange={set('category')} />
            <datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist></div>
          <div><label className="label" htmlFor="pu">Unit / size</label><input id="pu" className="input" maxLength={40} placeholder="1 kg, 500 ml, 1 pc" value={f.unitSize} onChange={set('unitSize')} /></div>
          <div><label className="label" htmlFor="pp">Price (₹)</label><input id="pp" className="input" required type="number" min="0.5" step="0.5" value={f.price} onChange={set('price')} /></div>
          <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
            <button className="btn btn-green" disabled={busy}>{busy ? 'Saving…' : initial ? 'Save changes' : 'Add product'}</button>
            <button type="button" className="btn" onClick={onCancel}>Cancel</button>
            {error && <p role="alert" className="font-bold text-[#B3261E]">{error}</p>}
          </div>
        </div>
      </div>
    </form>
  );
}

export default function ProductsTab() {
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(30);
  const [editing, setEditing] = useState(null); // null | 'new' | product
  const [error, setError] = useState('');

  useEffect(() => { api.products().then(setProducts).catch((e) => setError(e.message)); }, []);
  const categories = useMemo(() => [...new Set(products.map((p) => p.category))].sort(), [products]);
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return products.filter((p) => !s || p.name.toLowerCase().includes(s) || p.category.toLowerCase().includes(s));
  }, [products, q]);

  function saved(p, wasEdit) {
    setProducts((cur) => (wasEdit ? cur.map((x) => (x.id === p.id ? p : x)) : [p, ...cur]));
    setEditing(null);
  }

  async function remove(p) {
    if (!confirm(`Delete “${p.name}”? Customers won’t see it any more.`)) return;
    try { await api.deleteProduct(p.id); setProducts((cur) => cur.filter((x) => x.id !== p.id)); }
    catch (e) { setError(e.message); }
  }

  return (
    <div>
      {editing && <ProductForm key={editing === 'new' ? 'new' : editing.id} initial={editing === 'new' ? null : editing} categories={categories} onSaved={saved} onCancel={() => setEditing(null)} />}
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-52">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-brown" size={20} />
          <label htmlFor="psearch" className="sr-only">Search products</label>
          <input id="psearch" className="input pl-12" placeholder={`Search ${products.length} products`} value={q} onChange={(e) => { setQ(e.target.value); setLimit(30); }} />
        </div>
        <button className="btn btn-green" onClick={() => setEditing('new')}><Plus size={18} /> Add product</button>
      </div>
      {error && <p role="alert" className="card p-3 bg-berry font-bold mb-3">{error}</p>}

      <ul className="card divide-y-2 divide-ink/15 overflow-hidden">
        {shown.slice(0, limit).map((p) => (
          <li key={p.id} className="flex items-center gap-3 p-3">
            <ProductImage product={p} className="w-14 h-14 rounded-xl border-2 border-ink shrink-0" emojiClass="text-3xl" />
            <div className="flex-1 min-w-0">
              <p className="font-display font-semibold truncate">{p.name} <span className="text-brown font-sans text-sm">· {p.unitSize}</span></p>
              <p className="text-sm font-semibold text-brown truncate">{p.category}</p>
            </div>
            <p className="font-display font-bold">{inr(p.price)}</p>
            <button className="btn btn-sm" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`}><Pencil size={16} /></button>
            <button className="btn btn-sm btn-red" onClick={() => remove(p)} aria-label={`Delete ${p.name}`}><Trash2 size={16} /></button>
          </li>
        ))}
        {shown.length === 0 && <li className="p-8 text-center font-display text-xl">No products found.</li>}
      </ul>
      {shown.length > limit && <button className="btn w-full mt-4" onClick={() => setLimit(limit + 30)}>Show more ({shown.length - limit} left)</button>}
    </div>
  );
}
