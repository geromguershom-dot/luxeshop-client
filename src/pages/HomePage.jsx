import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productApi, categoryApi } from '../api/api';
import ProductCard from '../components/ProductCard';
import './HomePage.css';

const HERO_SLIDES = [
  {
    tag: 'Nouveauté 2024',
    title: 'Style sans\ncompromis',
    subtitle: 'Des pièces sélectionnées pour ceux qui refusent l\'ordinaire.',
    cta: 'Découvrir la collection',
    ctaLink: '/shop',
    bg: 'linear-gradient(135deg, #fff7f3 0%, #ffecd2 100%)',
    accent: '#ff6b35',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700',
  },
  {
    tag: 'Collection Été',
    title: 'Fraîcheur &\nélégance',
    subtitle: 'Les essentiels de la saison pour composer vos looks parfaits.',
    cta: 'Voir les essentiels',
    ctaLink: '/shop?category=clothing',
    bg: 'linear-gradient(135deg, #f0f7ff 0%, #e0f0ff 100%)',
    accent: '#6c63ff',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700',
  },
];

const FEATURES = [
  { icon: '🚀', title: 'Livraison Express', text: 'En 24-48h partout en France' },
  { icon: '🔄', title: 'Retours Gratuits', text: '30 jours pour changer d\'avis' },
  { icon: '🔒', title: 'Paiement Sécurisé', text: 'SSL & 3D Secure' },
  { icon: '💬', title: 'Support 7j/7', text: 'Réponse en moins d\'1h' },
];

export default function HomePage() {
  const [slide, setSlide] = useState(0);
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([productApi.getFeatured(), categoryApi.getAll()])
      .then(([featData, catData]) => {
        setFeatured(featData.products);
        setCategories(catData.categories.filter(c => c.id !== 'all'));
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setSlide(s => (s + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const s = HERO_SLIDES[slide];

  return (
    <div className="home-page">

      {/* Hero */}
      <section className="hero" style={{ background: s.bg }}>
        <div className="container hero-inner">
          <div className="hero-content">
            <span className="hero-tag" style={{ background: s.accent + '20', color: s.accent }}>
              {s.tag}
            </span>
            <h1 className="hero-title" style={{ '--accent': s.accent }}>
              {s.title.split('\n').map((line, i) => (
                <span key={i}>{line}{i < s.title.split('\n').length - 1 && <br/>}</span>
              ))}
            </h1>
            <p className="hero-subtitle">{s.subtitle}</p>
            <div className="hero-actions">
              <Link to={s.ctaLink} className="btn btn-secondary btn-lg">
                {s.cta} →
              </Link>
              <Link to="/shop" className="btn btn-outline btn-lg">
                Tout voir
              </Link>
            </div>
            <div className="hero-stats">
              <div className="hero-stat"><strong>10k+</strong><span>Clients</span></div>
              <div className="hero-stat-divider" />
              <div className="hero-stat"><strong>500+</strong><span>Produits</span></div>
              <div className="hero-stat-divider" />
              <div className="hero-stat"><strong>4.8★</strong><span>Note moyenne</span></div>
            </div>
          </div>
          <div className="hero-image-wrap">
            <img src={s.image} alt="Hero" className="hero-image" />
            <div className="hero-float-card">
              <span className="float-icon">🔥</span>
              <div>
                <div className="float-title">Bestsellers</div>
                <div className="float-sub">+200 vendus cette semaine</div>
              </div>
            </div>
          </div>
        </div>

        {/* Slide indicators */}
        <div className="hero-dots">
          {HERO_SLIDES.map((_, i) => (
            <button key={i} className={`hero-dot ${i === slide ? 'active' : ''}`} onClick={() => setSlide(i)} style={{ '--accent': s.accent }} />
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="features-bar">
        <div className="container features-grid">
          {FEATURES.map((f, i) => (
            <div key={i} className="feature-item">
              <span className="feature-icon">{f.icon}</span>
              <div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-text">{f.text}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="section categories-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-tag">Explorer</span>
              <h2 className="section-title">Nos catégories</h2>
            </div>
            <Link to="/shop" className="btn btn-outline btn-sm">Voir tout →</Link>
          </div>
          <div className="categories-grid">
            {categories.map(cat => (
              <Link key={cat.id} to={`/shop?category=${cat.id}`} className="category-card">
                <span className="category-icon">{cat.icon}</span>
                <span className="category-name">{cat.name}</span>
                <span className="category-count">{cat.count} articles</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="section featured-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-tag">Sélection</span>
              <h2 className="section-title">Nos coups de cœur ❤️</h2>
            </div>
            <Link to="/shop" className="btn btn-outline btn-sm">Voir tout →</Link>
          </div>
          {loading ? (
            <div className="products-loading">
              {[1,2,3,4].map(i => <div key={i} className="product-skeleton" />)}
            </div>
          ) : (
            <div className="products-grid">
              {featured.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Banner CTA */}
      <section className="section banner-section">
        <div className="container">
          <div className="banner">
            <div className="banner-content">
              <span className="banner-tag">Offre spéciale</span>
              <h2 className="banner-title">Jusqu'à -30% sur les accessoires</h2>
              <p className="banner-sub">Offre valable jusqu'au 31 décembre. Ne la manquez pas !</p>
              <Link to="/shop?category=accessories" className="btn btn-primary btn-lg">
                Profiter de l'offre →
              </Link>
            </div>
            <div className="banner-image">
              <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500" alt="Watch" />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <div className="footer-logo">⚡ LuxeShop</div>
            <p>La mode premium accessible à tous.</p>
            <div className="footer-socials">
              <a href="#" className="social-btn">📸</a>
              <a href="#" className="social-btn">🐦</a>
              <a href="#" className="social-btn">💼</a>
            </div>
          </div>
          <div className="footer-links">
            <h4>Boutique</h4>
            <Link to="/shop">Tous les produits</Link>
            <Link to="/shop?category=shoes">Chaussures</Link>
            <Link to="/shop?category=clothing">Vêtements</Link>
            <Link to="/shop?category=accessories">Accessoires</Link>
          </div>
          <div className="footer-links">
            <h4>Compte</h4>
            <Link to="/login">Connexion</Link>
            <Link to="/register">Inscription</Link>
            <Link to="/account/orders">Mes commandes</Link>
            <Link to="/cart">Mon panier</Link>
          </div>
          <div className="footer-links">
            <h4>Aide</h4>
            <a href="#">FAQ</a>
            <a href="#">Livraison</a>
            <a href="#">Retours</a>
            <a href="#">Contact</a>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="container">
            <p>© 2024 LuxeShop. Tous droits réservés.</p>
            <p>Fait avec ❤️ pour les passionnés de mode</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
