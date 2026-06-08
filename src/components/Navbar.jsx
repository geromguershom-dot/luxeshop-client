import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="navbar-inner container">
          {/* Logo */}
          <Link to="/" className="nav-logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">LuxeShop</span>
          </Link>

          {/* Nav links */}
          <div className="nav-links">
            <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Accueil</Link>
            <Link to="/shop" className={`nav-link ${location.pathname === '/shop' ? 'active' : ''}`}>Boutique</Link>
            <Link to="/shop?badge=true" className="nav-link nav-link-hot">
              🔥 Promos
            </Link>
          </div>

          {/* Actions */}
          <div className="nav-actions">
            <button className="nav-icon-btn" onClick={() => setSearchOpen(true)} title="Rechercher">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            </button>

            <Link to="/cart" className="nav-icon-btn nav-cart-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
              {count > 0 && <span className="cart-badge">{count}</span>}
            </Link>

            {user ? (
              <div className="nav-user-menu">
                <button className="nav-avatar">
                  <img src={user.avatar} alt={user.name} />
                  <span>{user.name.split(' ')[0]}</span>
                </button>
                <div className="user-dropdown">
                  <Link to="/account" className="dropdown-item">Mon compte</Link>
                  <Link to="/account/orders" className="dropdown-item">Mes commandes</Link>
                  {user.role === 'admin' && <Link to="/admin" className="dropdown-item dropdown-item-admin">⚙️ Admin</Link>}
                  <hr className="dropdown-divider" />
                  <button onClick={handleLogout} className="dropdown-item dropdown-item-danger">Déconnexion</button>
                </div>
              </div>
            ) : (
              <div className="nav-auth-btns">
                <Link to="/login" className="btn btn-ghost btn-sm">Connexion</Link>
                <Link to="/register" className="btn btn-primary btn-sm">S'inscrire</Link>
              </div>
            )}

            <button className="nav-hamburger" onClick={() => setMenuOpen(!menuOpen)}>
              <span className={menuOpen ? 'open' : ''}></span>
              <span className={menuOpen ? 'open' : ''}></span>
              <span className={menuOpen ? 'open' : ''}></span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="mobile-menu animate-fadeIn">
          <Link to="/" className="mobile-link">Accueil</Link>
          <Link to="/shop" className="mobile-link">Boutique</Link>
          <Link to="/shop?badge=true" className="mobile-link">🔥 Promos</Link>
          <Link to="/cart" className="mobile-link">🛍️ Panier {count > 0 && `(${count})`}</Link>
          <hr />
          {user ? (
            <>
              <Link to="/account" className="mobile-link">Mon compte</Link>
              {user.role === 'admin' && <Link to="/admin" className="mobile-link">Admin</Link>}
              <button onClick={handleLogout} className="mobile-link mobile-link-danger">Déconnexion</button>
            </>
          ) : (
            <>
              <Link to="/login" className="mobile-link">Connexion</Link>
              <Link to="/register" className="mobile-link">S'inscrire</Link>
            </>
          )}
        </div>
      )}

      {/* Search overlay */}
      {searchOpen && (
        <div className="search-overlay animate-fadeIn" onClick={() => setSearchOpen(false)}>
          <div className="search-modal" onClick={e => e.stopPropagation()}>
            <form onSubmit={handleSearch}>
              <input
                autoFocus
                className="search-input"
                placeholder="Rechercher sneakers, montres, sacs..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="search-submit">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              </button>
            </form>
            <p className="search-hint">Appuie sur Entrée pour rechercher · Échap pour fermer</p>
          </div>
        </div>
      )}
    </>
  );
}
