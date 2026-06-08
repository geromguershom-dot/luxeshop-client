import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { productApi, orderApi } from '../api/api';
import './AdminPage.css';

const STATUS_OPTIONS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', category: 'accessories', price: '', originalPrice: '', description: '', image: '', stock: '', badge: '' });

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/login'); return; }
    loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [s, p, o] = await Promise.all([productApi.getStats(), productApi.getAll(), orderApi.getAll()]);
      setStats(s);
      setProducts(p.products);
      setOrders(o.orders);
    } finally { setLoading(false); }
  };

  const showMsg = (msg, isError = false) => {
    if (isError) setError(msg); else setSuccess(msg);
    setTimeout(() => { setSuccess(''); setError(''); }, 3000);
  };

  const openAdd = () => { setEditProduct(null); setForm({ name: '', category: 'accessories', price: '', originalPrice: '', description: '', image: '', stock: '', badge: '' }); setShowForm(true); };
  const openEdit = (p) => { setEditProduct(p); setForm({ name: p.name, category: p.category, price: p.price, originalPrice: p.originalPrice || '', description: p.description, image: p.image, stock: p.stock, badge: p.badge || '' }); setShowForm(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editProduct) await productApi.update(editProduct.id, form);
      else await productApi.create(form);
      showMsg(editProduct ? 'Produit mis à jour !' : 'Produit créé !');
      setShowForm(false); loadData();
    } catch (err) { showMsg(err.message, true); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce produit ?')) return;
    try { await productApi.remove(id); showMsg('Produit supprimé !'); loadData(); }
    catch (err) { showMsg(err.message, true); }
  };

  const handleStatusChange = async (orderId, status) => {
    try { await orderApi.updateStatus(orderId, status); showMsg('Statut mis à jour !'); loadData(); }
    catch (err) { showMsg(err.message, true); }
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="admin-page">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-logo">⚡ Admin</div>
        <nav className="admin-nav">
          {[['dashboard','📊','Dashboard'], ['products','📦','Produits'], ['orders','🛍️','Commandes']].map(([t, icon, label]) => (
            <button key={t} className={`admin-nav-item ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              <span>{icon}</span>{label}
            </button>
          ))}
          <hr className="admin-nav-divider" />
          <Link to="/" className="admin-nav-item">🏠 Retour site</Link>
        </nav>
        <div className="admin-user">
          <img src={user.avatar} alt={user.name} />
          <div>
            <div className="admin-user-name">{user.name}</div>
            <div className="admin-user-role">Administrateur</div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="admin-main">
        {/* Topbar */}
        <div className="admin-topbar">
          <h1 className="admin-page-title">
            {{ dashboard: 'Dashboard', products: 'Gestion Produits', orders: 'Commandes' }[tab]}
          </h1>
          {success && <div className="alert alert-success">{success}</div>}
          {error && <div className="alert alert-error">{error}</div>}
          {tab === 'products' && <button className="btn btn-primary" onClick={openAdd}>+ Ajouter un produit</button>}
        </div>

        {loading ? (
          <div className="admin-loading">
            {[1,2,3,4].map(i => <div key={i} className="admin-skeleton" />)}
          </div>
        ) : (
          <>
            {/* Dashboard */}
            {tab === 'dashboard' && stats && (
              <div>
                <div className="dashboard-stats">
                  {[
                    { icon: '📦', label: 'Produits', value: stats.total, color: '#6366f1' },
                    { icon: '📊', label: 'Stock total', value: stats.totalStock, color: '#10b981' },
                    { icon: '💰', label: 'Prix moyen', value: `${stats.avgPrice} €`, color: '#f59e0b' },
                    { icon: '🛍️', label: 'Commandes', value: orders.length, color: '#ef4444' },
                    { icon: '⭐', label: 'Note moy.', value: `${stats.avgRating}/5`, color: '#8b5cf6' },
                    { icon: '💵', label: 'Revenu', value: `${orders.reduce((s, o) => s + o.total, 0).toFixed(0)} €`, color: '#06b6d4' },
                  ].map((s, i) => (
                    <div key={i} className="dash-stat-card" style={{ '--accent': s.color }}>
                      <span className="dash-stat-icon">{s.icon}</span>
                      <div>
                        <div className="dash-stat-value">{s.value}</div>
                        <div className="dash-stat-label">{s.label}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <h3 className="admin-section-title">Dernières commandes</h3>
                <div className="admin-orders-preview">
                  {orders.slice(0, 5).map(o => (
                    <div key={o.id} className="admin-order-row">
                      <span className="order-num">#{o.id}</span>
                      <span>User #{o.userId}</span>
                      <span>{o.items.length} article{o.items.length > 1 ? 's' : ''}</span>
                      <span className="order-amount">{o.total.toFixed(2)} €</span>
                      <span className={`admin-status-badge status-${o.status}`}>{o.status}</span>
                    </div>
                  ))}
                  {orders.length === 0 && <p className="admin-empty">Aucune commande.</p>}
                </div>
              </div>
            )}

            {/* Products */}
            {tab === 'products' && (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>Image</th><th>Nom</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Note</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id}>
                        <td><img src={p.image} alt={p.name} className="admin-product-img" /></td>
                        <td><div className="admin-product-name">{p.name}</div>{p.badge && <span className="badge badge-brand">{p.badge}</span>}</td>
                        <td><span className="category-tag">{p.category}</span></td>
                        <td>
                          <strong>{p.price} €</strong>
                          {p.originalPrice && <span className="admin-original"> {p.originalPrice} €</span>}
                        </td>
                        <td><span className={`stock-indicator ${p.stock <= 5 ? 'low' : ''}`}>{p.stock}</span></td>
                        <td>⭐ {p.rating}</td>
                        <td>
                          <div className="admin-actions">
                            <button className="admin-btn-edit" onClick={() => openEdit(p)}>✏️</button>
                            <button className="admin-btn-delete" onClick={() => handleDelete(p.id)}>🗑️</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Orders */}
            {tab === 'orders' && (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>#</th><th>Client</th><th>Articles</th><th>Total</th><th>Date</th><th>Statut</th></tr>
                  </thead>
                  <tbody>
                    {orders.map(o => (
                      <tr key={o.id}>
                        <td><strong>#{o.id}</strong></td>
                        <td>User #{o.userId}</td>
                        <td>{o.items.map(i => i.name).join(', ').slice(0, 40)}...</td>
                        <td><strong>{o.total.toFixed(2)} €</strong></td>
                        <td>{new Date(o.createdAt).toLocaleDateString('fr-FR')}</td>
                        <td>
                          <select
                            className={`status-select status-${o.status}`}
                            value={o.status}
                            onChange={e => handleStatusChange(o.id, e.target.value)}
                          >
                            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && <tr><td colSpan="6" className="admin-empty">Aucune commande.</td></tr>}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>

      {/* Product form modal */}
      {showForm && (
        <div className="admin-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editProduct ? 'Modifier le produit' : 'Nouveau produit'}</h3>
              <button onClick={() => setShowForm(false)} className="modal-close-btn">✕</button>
            </div>
            <form onSubmit={handleSave} className="admin-product-form">
              <div className="form-grid">
                <div className="form-field-group">
                  <label className="label">Nom *</label>
                  <input className="input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                </div>
                <div className="form-field-group">
                  <label className="label">Catégorie</label>
                  <select className="input" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                    {['shoes','clothing','accessories','bags'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-field-group">
                  <label className="label">Prix (€) *</label>
                  <input className="input" type="number" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required />
                </div>
                <div className="form-field-group">
                  <label className="label">Prix original (€)</label>
                  <input className="input" type="number" step="0.01" value={form.originalPrice} onChange={e => setForm({...form, originalPrice: e.target.value})} />
                </div>
                <div className="form-field-group">
                  <label className="label">Stock</label>
                  <input className="input" type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} />
                </div>
                <div className="form-field-group">
                  <label className="label">Badge</label>
                  <input className="input" placeholder="Ex: Nouveau, -20%..." value={form.badge} onChange={e => setForm({...form, badge: e.target.value})} />
                </div>
              </div>
              <div className="form-field-group full">
                <label className="label">URL Image</label>
                <input className="input" value={form.image} onChange={e => setForm({...form, image: e.target.value})} placeholder="https://..." />
              </div>
              <div className="form-field-group full">
                <label className="label">Description</label>
                <textarea className="input" rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
              </div>
              <div className="admin-modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">{editProduct ? 'Mettre à jour' : 'Créer le produit'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
