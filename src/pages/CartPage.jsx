import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderApi } from '../api/api';
import './CartPage.css';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, clearCart, total, count } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleCheckout = async () => {
    if (!user) return navigate('/login');
    setPlacing(true); setError('');
    try {
      const items = cart.map(i => ({ productId: i.id, quantity: i.quantity }));
      const data = await orderApi.place({ items, paymentMethod: 'card' });
      clearCart();
      setSuccess(true);
      setTimeout(() => navigate('/account/orders'), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  if (success) return (
    <div className="cart-page">
      <div className="container cart-success">
        <div className="success-icon">🎉</div>
        <h2>Commande passée !</h2>
        <p>Merci pour votre achat. Redirection vers vos commandes...</p>
        <div className="spinner spinner-dark" style={{ marginTop: 16 }} />
      </div>
    </div>
  );

  if (cart.length === 0) return (
    <div className="cart-page">
      <div className="container cart-empty">
        <div className="empty-icon">🛍️</div>
        <h2>Votre panier est vide</h2>
        <p>Ajoutez des produits pour commencer vos achats.</p>
        <Link to="/shop" className="btn btn-primary btn-lg">Découvrir la boutique</Link>
      </div>
    </div>
  );

  const shipping = total >= 100 ? 0 : 5.99;
  const finalTotal = total + shipping;

  return (
    <div className="cart-page">
      <div className="container">
        <div className="cart-header">
          <h1 className="cart-title">Mon panier</h1>
          <span className="cart-count">{count} article{count > 1 ? 's' : ''}</span>
        </div>

        <div className="cart-layout">
          {/* Items */}
          <div className="cart-items">
            {shipping === 0 && (
              <div className="shipping-badge">🎁 Livraison offerte à partir de 100€ — félicitations !</div>
            )}
            {shipping > 0 && (
              <div className="shipping-progress">
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${Math.min((total / 100) * 100, 100)}%` }} />
                </div>
                <p>Plus que <strong>{(100 - total).toFixed(2)}€</strong> pour la livraison offerte !</p>
              </div>
            )}

            {cart.map(item => (
              <div key={item.cartKey} className="cart-item animate-fadeUp">
                <Link to={`/product/${item.id}`} className="cart-item-image">
                  <img src={item.image} alt={item.name} />
                </Link>
                <div className="cart-item-info">
                  <Link to={`/product/${item.id}`} className="cart-item-name">{item.name}</Link>
                  <div className="cart-item-meta">
                    {item.selectedColor && <span className="meta-color" style={{ background: item.selectedColor }} />}
                    {item.selectedSize && <span className="meta-size">{item.selectedSize}</span>}
                  </div>
                  <div className="cart-item-price">{item.price.toFixed(2)} €</div>
                </div>
                <div className="cart-item-actions">
                  <div className="cart-qty">
                    <button onClick={() => updateQuantity(item.cartKey, item.quantity - 1)}>−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}>+</button>
                  </div>
                  <div className="cart-subtotal">{(item.price * item.quantity).toFixed(2)} €</div>
                  <button className="cart-remove" onClick={() => removeFromCart(item.cartKey)}>✕</button>
                </div>
              </div>
            ))}

            <button className="btn btn-outline btn-sm cart-clear" onClick={clearCart}>Vider le panier</button>
          </div>

          {/* Summary */}
          <div className="cart-summary">
            <h3 className="summary-title">Récapitulatif</h3>
            <div className="summary-rows">
              <div className="summary-row">
                <span>Sous-total ({count} articles)</span>
                <span>{total.toFixed(2)} €</span>
              </div>
              <div className="summary-row">
                <span>Livraison</span>
                <span className={shipping === 0 ? 'free' : ''}>{shipping === 0 ? 'Gratuite 🎁' : `${shipping.toFixed(2)} €`}</span>
              </div>
              <div className="summary-divider" />
              <div className="summary-row summary-total">
                <span>Total</span>
                <span>{finalTotal.toFixed(2)} €</span>
              </div>
            </div>

            {error && <div className="alert alert-error" style={{ marginBottom: 12 }}>{error}</div>}

            <button
              className="btn btn-primary btn-lg summary-btn"
              onClick={handleCheckout}
              disabled={placing}
            >
              {placing ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Traitement...</> : user ? '💳 Commander maintenant' : '🔒 Se connecter pour commander'}
            </button>

            <div className="summary-trust">
              <span>🔒 Paiement 100% sécurisé</span>
              <span>🚀 Livraison sous 48h</span>
            </div>

            <div className="summary-payment-icons">
              <span title="Visa">💳</span>
              <span title="Mastercard">💳</span>
              <span title="PayPal">🅿️</span>
              <span title="Apple Pay">🍎</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
