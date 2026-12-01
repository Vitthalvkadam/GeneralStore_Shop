import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CartCtx = createContext(null);
const KEY = 'sr_cart';

const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(items)); }, [items]);

  const add = useCallback((p) => setItems((cur) => {
    const found = cur.find((i) => i.id === p.id);
    if (found) return cur.map((i) => (i.id === p.id ? { ...i, qty: Math.min(i.qty + 1, 50) } : i));
    return [...cur, { id: p.id, name: p.name, category: p.category, unitSize: p.unitSize, price: p.price, imageUrl: p.imageUrl, qty: 1 }];
  }), []);

  const setQty = useCallback((id, qty) => setItems((cur) =>
    qty <= 0 ? cur.filter((i) => i.id !== id) : cur.map((i) => (i.id === id ? { ...i, qty: Math.min(qty, 50) } : i))), []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => ({
    items, add, setQty, clear,
    count: items.reduce((s, i) => s + i.qty, 0),
    total: items.reduce((s, i) => s + i.qty * i.price, 0),
  }), [items, add, setQty, clear]);

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export const useCart = () => useContext(CartCtx);
