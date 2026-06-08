const BASE = '/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const handle = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erreur serveur');
  return data;
};

// Auth
export const authApi = {
  register: (body) => fetch(`${BASE}/auth/register`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handle),
  login: (body) => fetch(`${BASE}/auth/login`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handle),
  getMe: () => fetch(`${BASE}/auth/me`, { headers: getHeaders() }).then(handle),
};

// Products
export const productApi = {
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return fetch(`${BASE}/products${q ? '?' + q : ''}`, { headers: getHeaders() }).then(handle);
  },
  getOne: (id) => fetch(`${BASE}/products/${id}`, { headers: getHeaders() }).then(handle),
  getFeatured: () => fetch(`${BASE}/products/featured`, { headers: getHeaders() }).then(handle),
  getStats: () => fetch(`${BASE}/products/stats`, { headers: getHeaders() }).then(handle),
  create: (body) => fetch(`${BASE}/products`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handle),
  update: (id, body) => fetch(`${BASE}/products/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(body) }).then(handle),
  remove: (id) => fetch(`${BASE}/products/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handle),
};

// Categories
export const categoryApi = {
  getAll: () => fetch(`${BASE}/categories`, { headers: getHeaders() }).then(handle),
};

// Orders
export const orderApi = {
  place: (body) => fetch(`${BASE}/orders`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handle),
  getMyOrders: () => fetch(`${BASE}/orders/my-orders`, { headers: getHeaders() }).then(handle),
  getAll: () => fetch(`${BASE}/orders`, { headers: getHeaders() }).then(handle),
  updateStatus: (id, status) => fetch(`${BASE}/orders/${id}/status`, { method: 'PATCH', headers: getHeaders(), body: JSON.stringify({ status }) }).then(handle),
};
