import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderApi } from '../api/api';
import './AccountPage.css';

const STATUS_COLORS = {
  pending: { bg: '#fef3c7', color: '#92400e', label: 'En attente' },
  confirmed: { bg: '#dbeafe', color: '#1e40af', label: 'Confirmée' },
  processing: { bg: '#ede9fe', color: '#5b21b6', label: 'En cours' },
  shipped: { bg: '#d1fae5', color: '#065f46', label: 'Expédiée' },
  delivered: { bg: '#d1fae5', color: '#065f46', label: 'Livrée ✓' },
  cancelled: { bg: '#fee2e2', color: '#991b1b', label: 'Annulée' },
};

export default function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('orders');

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    orderApi.getMyOrders()
      .then(d => setOrders(d.orders))
      .finally(() => setLoading(false));
  }, [user]);

  const handleLogout = () => { logout(); navigate('/'); };

  if (!user) return null;

  return (
    <div className="account-page">
      <div className="container">
        {/* Profile header */}
        <div className="account-header">
          <div className="account-avatar-wrap">
            <img src={user.avatar} alt={user.name} className="account-avatar" />
            {user.role === 'admin' && <span className="account-admin-badge">Admin</span>}
          </div>
          <div className="account-info">
            <h1 className="account-name">{user.name}</h1>
            <p className="account-email">{user.email}</p>
            <p className="account-since">Membre depuis {new Date(user.createdAt).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' })}</p>
          </div>
          <div className="account-header-actions">
            {user.role === 'admin' && <Link to="/admin" className="btn btn-outline">⚙️ Admin Panel</Link>}
            <button className="btn btn-ghost" onClick={handleLogout}>Déconnexion</button>
          </div>
        </div>

        {/* Stats */}
        <div className="account-stats">
          <div className="acc-stat"><span>{orders.length}</span><label>Commandes</label></div>
          <div className="acc-stat"><span>{orders.filter(o => o.status === 'delivered').length}</span><label>Livrées</label></div>
          <div className="acc-stat"><span>{orders.reduce((s, o) => s + o.total, 0).toFixed(0)} €</span><label>Dépensé</label></div>
          <div className="acc-stat"><span>⭐ VIP</span><label>Statut</label></div>
        </div>

        {/* Tabs */}
        <div className="account-tabs">
          {['orders', 'wishlist', 'settings'].map(t => (
            <button key={t} className={`acc-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {{ orders: '📦 Mes commandes', wishlist: '❤️ Favoris', settings: '⚙️ Paramètres' }[t]}
            </button>
          ))}
        </div>

        {/* Orders tab */}
        {tab === 'orders' && (
          <div className="orders-section">
            {loading ? (
              <div className="orders-loading">Chargement...</div>
            ) : orders.length === 0 ? (
              <div className="orders-empty">
                <span>📦</span>
                <h3>Aucune commande</h3>
                <p>Vos commandes apparaîtront ici.</p>
                <Link to="/shop" className="btn btn-primary">Commencer mes achats</Link>
              </div>
            ) : (
              <div className="orders-list">
                {orders.map(order => {
                  const status = STATUS_COLORS[order.status] || STATUS_COLORS.pending;
                  return (
                    <div key={order.id} className="order-card">
                      <div className="order-card-header">
                        <div>
                          <span className="order-id">Commande #{order.id}</span>
                          <span className="order-date">{new Date(order.createdAt).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                        <span className="order-status" style={{ background: status.bg, color: status.color }}>
                          {status.label}
                        </span>
                      </div>
                      <div className="order-items">
                        {order.items.map((item, i) => (
                          <div key={i} className="order-item">
                            <img src={item.image} alt={item.name} />
                            <span>{item.name}</span>
                            <span>×{item.quantity}</span>
                            <span className="order-item-price">{(item.price * item.quantity).toFixed(2)} €</span>
                          </div>
                        ))}
                      </div>
                      <div className="order-card-footer">
                        <span>Total : <strong>{order.total.toFixed(2)} €</strong></span>
                        <Link to="/shop" className="btn btn-outline btn-sm">Racheter</Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'wishlist' && (
          <div className="acc-placeholder">
            <span>❤️</span>
            <h3>Votre liste de favoris</h3>
            <p>Les produits que vous avez aimés apparaîtront ici.</p>
            <Link to="/shop" className="btn btn-primary">Explorer la boutique</Link>
          </div>
        )}

        {tab === 'settings' && (
          <div className="acc-settings">
            <div className="settings-card">
              <h3>Informations personnelles</h3>
              <div className="settings-field"><label>Nom</label><input className="input" defaultValue={user.name} /></div>
              <div className="settings-field"><label>Email</label><input className="input" defaultValue={user.email} /></div>
              <button className="btn btn-primary">Sauvegarder</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
