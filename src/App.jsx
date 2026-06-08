import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import AccountPage from './pages/AccountPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <>
      <Routes>
        {/* Admin — no navbar */}
        <Route path="/admin" element={<AdminPage />} />

        {/* All other pages — with navbar */}
        <Route path="*" element={
          <>
            <Navbar />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/product/:id" element={<ProductPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/account/orders" element={<AccountPage />} />
              <Route path="*" element={
                <div style={{ textAlign: 'center', padding: '180px 24px' }}>
                  <h1 style={{ fontSize: '4rem', fontWeight: 800 }}>404</h1>
                  <p style={{ color: 'var(--text-3)', marginTop: 12, marginBottom: 24 }}>Page introuvable</p>
                  <a href="/" className="btn btn-primary">Retour à l'accueil</a>
                </div>
              } />
            </Routes>
          </>
        } />
      </Routes>
    </>
  );
}
