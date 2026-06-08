import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const data = await login(form.email, form.password);
      navigate(data.user.role === 'admin' ? '/admin' : '/');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <Link to="/" className="auth-logo">⚡ LuxeShop</Link>
          <h1 className="auth-tagline">Style,<br/>redéfini.</h1>
          <p>Rejoignez des milliers de passionnés de mode qui font confiance à LuxeShop.</p>
          <div className="auth-testimonial">
            <div className="testimonial-avatar">👤</div>
            <div>
              <p className="testimonial-text">"LuxeShop a complètement changé ma façon de faire du shopping. Des produits incroyables !"</p>
              <p className="testimonial-author">— Sophie M., cliente depuis 2022</p>
            </div>
          </div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-form-wrap">
          <h2 className="auth-title">Bon retour ! 👋</h2>
          <p className="auth-subtitle">Connectez-vous pour accéder à votre compte</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handle} className="auth-form">
            <div className="form-field">
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="vous@exemple.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
            <div className="form-field">
              <label className="label">Mot de passe</label>
              <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
            </div>
            <button className="btn btn-primary btn-lg auth-submit" disabled={loading}>
              {loading ? <><span className="spinner" /> Connexion...</> : 'Se connecter →'}
            </button>
          </form>

          <div className="auth-divider"><span>ou continuer avec</span></div>
          <div className="auth-demo">
            <button className="btn btn-outline" onClick={() => setForm({ email: 'admin@luxeshop.com', password: 'admin123' })}>
              ⚙️ Compte Admin démo
            </button>
          </div>

          <p className="auth-switch">Pas encore de compte ? <Link to="/register">S'inscrire gratuitement</Link></p>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-left" style={{ background: 'linear-gradient(135deg, #f0f7ff 0%, #e8f4ff 100%)' }}>
        <div className="auth-left-content">
          <Link to="/" className="auth-logo">⚡ LuxeShop</Link>
          <h1 className="auth-tagline">Rejoignez<br/>la communauté.</h1>
          <p>Des avantages exclusifs, des offres personnalisées et une expérience shopping unique.</p>
          <div className="auth-perks">
            {['🎁 10% de réduction sur votre 1ère commande', '🚀 Livraison express prioritaire', '⭐ Accès aux ventes privées', '💬 Support client dédié'].map((p, i) => (
              <div key={i} className="perk">{p}</div>
            ))}
          </div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-form-wrap">
          <h2 className="auth-title">Créer un compte 🎉</h2>
          <p className="auth-subtitle">C'est gratuit et prend moins d'une minute</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handle} className="auth-form">
            <div className="form-field">
              <label className="label">Nom complet</label>
              <input className="input" type="text" placeholder="Jean Dupont" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div className="form-field">
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="vous@exemple.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
            <div className="form-field">
              <label className="label">Mot de passe</label>
              <input className="input" type="password" placeholder="Min. 6 caractères" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required minLength={6} />
            </div>
            <button className="btn btn-primary btn-lg auth-submit" disabled={loading}>
              {loading ? <><span className="spinner" /> Création...</> : 'Créer mon compte →'}
            </button>
          </form>

          <p className="auth-switch">Déjà un compte ? <Link to="/login">Se connecter</Link></p>
        </div>
      </div>
    </div>
  );
}
