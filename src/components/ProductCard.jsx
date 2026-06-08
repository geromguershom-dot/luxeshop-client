import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './ProductCard.css';

function Stars({ rating }) {
  return (
    <div className="stars">
      {[1,2,3,4,5].map(s => (
        <span key={s} className="star" style={{ color: s <= Math.round(rating) ? '#f59e0b' : '#d1d5db' }}>★</span>
      ))}
      <span className="rating-text">{rating}</span>
    </div>
  );
}

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const [wishlist, setWishlist] = useState(false);

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  const handleAdd = (e) => {
    e.preventDefault();
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <Link to={`/product/${product.id}`} className="product-card">
      <div className="product-image-wrap">
        <img src={product.image} alt={product.name} className="product-image" loading="lazy" />

        {/* Badges */}
        <div className="product-badges">
          {product.badge && <span className="product-badge">{product.badge}</span>}
          {discount && <span className="product-badge product-badge-discount">-{discount}%</span>}
          {product.stock <= 5 && product.stock > 0 && <span className="product-badge product-badge-urgent">⚡ Plus que {product.stock}</span>}
        </div>

        {/* Wishlist */}
        <button
          className={`product-wishlist ${wishlist ? 'active' : ''}`}
          onClick={e => { e.preventDefault(); setWishlist(!wishlist); }}
        >
          {wishlist ? '❤️' : '🤍'}
        </button>

        {/* Quick add */}
        <div className="product-overlay">
          <button className={`product-add-btn ${added ? 'added' : ''}`} onClick={handleAdd}>
            {added ? '✓ Ajouté !' : '+ Ajouter au panier'}
          </button>
        </div>
      </div>

      <div className="product-info">
        <div className="product-category">{product.category}</div>
        <h3 className="product-name">{product.name}</h3>
        <Stars rating={product.rating} />
        <div className="product-footer">
          <div className="product-prices">
            <span className="product-price">{product.price.toFixed(2)} €</span>
            {product.originalPrice && (
              <span className="product-original">{product.originalPrice.toFixed(2)} €</span>
            )}
          </div>
          {product.colors && product.colors.length > 0 && (
            <div className="product-colors">
              {product.colors.slice(0, 4).map((c, i) => (
                <span key={i} className="color-dot" style={{ background: c }} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
