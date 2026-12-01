// Customer order history lives only in this browser (localStorage), as requested.
const KEY = 'sr_orders';

export const getHistory = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};

const write = (list) => localStorage.setItem(KEY, JSON.stringify(list.slice(0, 100)));

export function rememberOrder(o) {
  const entry = {
    code: o.code, total: o.total, createdAt: o.createdAt, status: o.status,
    paymentStatus: o.paymentStatus, paymentMethod: o.paymentMethod,
    lines: o.lines.map((l) => ({ name: l.name, unitSize: l.unitSize, qty: l.qty, price: l.price })),
  };
  write([entry, ...getHistory().filter((h) => h.code !== o.code)]);
}

/** Refresh stored status/payment from fresh server data. */
export function syncOrders(fresh) {
  const map = new Map(fresh.map((o) => [o.code, o]));
  const next = getHistory().map((h) => {
    const o = map.get(h.code);
    return o ? { ...h, status: o.status, paymentStatus: o.paymentStatus, paymentMethod: o.paymentMethod } : h;
  });
  write(next);
  return next;
}

export const clearHistory = () => localStorage.removeItem(KEY);
