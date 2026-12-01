const TOKEN_KEY = 'sr_admin_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

async function request(path, { method = 'GET', body, form, auth = false } = {}) {
  const headers = {};
  if (auth && getToken()) headers.Authorization = `Bearer ${getToken()}`;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(path, { method, headers, body: payload });
  } catch {
    throw new Error('Cannot reach the shop server. Is the backend running?');
  }
  if (auth && (res.status === 401 || res.status === 403)) {
    clearToken();
    window.dispatchEvent(new Event('sr-logout'));
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message || `Something went wrong (${res.status})`);
  return data;
}

export const api = {
  // public
  products: () => request('/api/products'),
  settings: () => request('/api/settings'),
  createOrder: (body) => request('/api/orders', { method: 'POST', body }),
  order: (code) => request(`/api/orders/${encodeURIComponent(code)}`),
  ordersByCodes: (codes) => request(`/api/orders?codes=${codes.map(encodeURIComponent).join(',')}`),
  claimPayment: (code, utr) => request(`/api/orders/${encodeURIComponent(code)}/payment-claim`, { method: 'POST', body: { utr } }),
  // auth
  login: (email, password) => request('/api/auth/login', { method: 'POST', body: { email, password } }),
  me: () => request('/api/admin/me', { auth: true }),
  // admin
  adminOrders: () => request('/api/admin/orders', { auth: true }),
  setStatus: (id, status) => request(`/api/admin/orders/${id}/status`, { method: 'PATCH', body: { status }, auth: true }),
  setPayment: (id, paymentStatus) => request(`/api/admin/orders/${id}/payment`, { method: 'PATCH', body: { paymentStatus }, auth: true }),
  addProduct: (form) => request('/api/admin/products', { method: 'POST', form, auth: true }),
  updateProduct: (id, form) => request(`/api/admin/products/${id}`, { method: 'PUT', form, auth: true }),
  deleteProduct: (id) => request(`/api/admin/products/${id}`, { method: 'DELETE', auth: true }),
  saveSettings: (body) => request('/api/admin/settings', { method: 'PUT', body, auth: true }),
};
