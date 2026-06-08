import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productApi } from '../api/api';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import './ProductPage.css';

function Stars({ rating, reviews }) {
  return (
    <div className="pp-stars">
      {[1,2,3,4,5].map(s => (
        <span key={s} style={{ color: s <= Math.round(rating) ? '#f59e0b' : '#d1d5db', fontSize: '1.1rem' }}>★</span>
      ))}
      <span className="pp-rating">{rating}</span>
      <span className="pp-reviews">({reviews} avis)</span>
    </div>
  );
}

export default function ProductPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [tab, setTab] = useState('description');

  useEffect(() => {
    setLoading(true);
    window.scrollTo(0, 0);
    productApi.getOne(id)
      .then(d => {
        setProduct(d.product);
        setRelated(d.related);
        setSelectedColor(d.product.colors?.[0] || null);
        setSelectedSize(d.product.sizes?.[0] || null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleAdd = () => {
    addToCart(product, quantity, selectedSize, selectedColor);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return (
    <div className="pp-loading">
      <div className="pp-skeleton-img" />
      <div className="pp-skeleton-content">
        {[1,2,3,4].map(i => <div key={i} className="pp-skeleton-line" style={{ width: `${70 - i * 10}%` }} />)}
      </div>
    </div>
  );

  if (!product) return <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}><p>Produit non trouvé.</p><Link to="/shop" className="btn btn-primary" style={{ marginTop: 16 }}>Retour boutique</Link></div>;

  const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : null;

  return (
    <div className="pp-page">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="breadcrumb">
          <Link to="/">Accueil</Link> / <Link to="/shop">Boutique</Link> / <Link to={`/shop?category=${product.category}`}>{product.category}</Link> / <span>{product.name}</span>
        </nav>

        <div className="pp-grid">
          {/* Image */}
          <div className="pp-image-section">
            <div className="pp-image-main">
              <img src={product.image} alt={product.name} />
              {product.badge && <span className="pp-badge">{product.badge}</span>}
              {discount && <span className="pp-badge pp-badge-discount">-{discount}%</span>}
            </div>
          </div>

          {/* Info */}
          <div className="pp-info">
            <div className="pp-category">{product.category}</div>
            <h1 className="pp-title">{product.name}</h1>
            <Stars rating={product.rating} reviews={product.reviews} />

            <div className="pp-price-row">
              <span className="pp-price">{product.price.toFixed(2)} €</span>
              {product.originalPrice && <span className="pp-original">{product.originalPrice.toFixed(2)} €</span>}
              {discount && <span className="pp-discount-tag">-{discount}%</span>}
            </div>

            <p className="pp-description">{product.description}</p>

            {/* Colors */}
            {product.colors && product.colors.length > 0 && (
              <div className="pp-option-group">
                <label className="pp-option-label">Couleur</label>
                <div className="pp-colors">
                  {product.colors.map((c, i) => (
                    <button
                      key={i}
                      className={`pp-color ${selectedColor === c ? 'active' : ''}`}
                      style={{ background: c }}
                      onClick={() => setSelectedColor(c)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="pp-option-group">
                <label className="pp-option-label">Taille</label>
                <div className="pp-sizes">
                  {product.sizes.map(s => (
                    <button
                      key={s}
                      className={`pp-size ${selectedSize === s ? 'active' : ''}`}
                      onClick={() => setSelectedSize(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="pp-option-group">
              <label className="pp-option-label">Quantité</label>
              <div className="pp-qty">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}>+</button>
                <span className="pp-stock">
                  {product.stock > 0 ? `${product.stock} disponibles` : '⚠️ Rupture de stock'}
                </span>
              </div>
            </div>

            {/* CTA */}
            <div className="pp-actions">
              <button
                className={`btn btn-primary btn-lg pp-add-btn ${added ? 'added' : ''}`}
                onClick={handleAdd}
                disabled={product.stock === 0}
              >
                {added ? '✓ Ajouté au panier !' : product.stock === 0 ? 'Rupture de stock' : '🛍️ Ajouter au panier'}
              </button>
              <Link to="/cart" className="btn btn-secondary btn-lg">Voir le panier</Link>
            </div>

            {/* Trust badges */}
            <div className="pp-trust">
              <div className="trust-item"><span>🚀</span> Livraison 24-48h</div>
              <div className="trust-item"><span>🔄</span> Retours 30j</div>
              <div className="trust-item"><span>🔒</span> Paiement sécurisé</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="pp-tabs">
          <div className="pp-tab-nav">
            {['description', 'details', 'reviews'].map(t => (
              <button key={t} className={`pp-tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                {{ description: 'Description', details: 'Détails', reviews: `Avis (${product.reviews})` }[t]}
              </button>
            ))}
          </div>
          <div className="pp-tab-content">
            {tab === 'description' && <p>{product.description}</p>}
            {tab === 'details' && (
              <div className="pp-details-grid">
                <div><strong>Catégorie</strong><span>{product.category}</span></div>
                <div><strong>Stock</strong><span>{product.stock} unités</span></div>
                <div><strong>Note</strong><span>{product.rating}/5 ⭐</span></div>
                <div><strong>Avis</strong><span>{product.reviews} clients</span></div>
              </div>
            )}
            {tab === 'reviews' && (
              <div className="pp-reviews-placeholder">
                <span>⭐</span>
                <h3>{product.rating}/5 — {product.reviews} avis</h3>
                <p>Les avis clients seront affichés ici.</p>
              </div>
            )}
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="pp-related">
            <h2 className="section-title" style={{ marginBottom: 24 }}>Vous aimerez aussi</h2>
            <div className="pp-related-grid">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
