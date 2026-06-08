import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productApi, categoryApi } from '../api/api';
import ProductCard from '../components/ProductCard';
import './ShopPage.css';

const SORTS = [
  { value: '', label: 'Pertinence' },
  { value: 'price_asc', label: 'Prix croissant' },
  { value: 'price_desc', label: 'Prix décroissant' },
  { value: 'rating', label: 'Mieux notés' },
  { value: 'newest', label: 'Nouveautés' },
];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || '';
  const badge = searchParams.get('badge') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
    categoryApi.getAll().then(d => setCategories(d.categories));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (category) params.category = category;
    if (search) params.search = search;
    if (sort) params.sort = sort;
    if (badge) params.badge = badge;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;

    productApi.getAll(params)
      .then(d => { setProducts(d.products); setTotal(d.total); })
      .finally(() => setLoading(false));
  }, [category, search, sort, badge, minPrice, maxPrice]);

  const setParam = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value); else p.delete(key);
    setSearchParams(p);
  };

  const clearFilters = () => setSearchParams({});

  const hasFilters = category || search || sort || badge || minPrice || maxPrice;

  return (
    <div className="shop-page">
      <div className="container">
        {/* Header */}
        <div className="shop-header">
          <div>
            <h1 className="shop-title">
              {search ? `Résultats pour "${search}"` : category ? categories.find(c => c.id === category)?.name || 'Boutique' : badge ? '🔥 Promotions' : 'Toute la boutique'}
            </h1>
            <p className="shop-count">{total} produit{total > 1 ? 's' : ''} trouvé{total > 1 ? 's' : ''}</p>
          </div>
          {hasFilters && (
            <button className="btn btn-outline btn-sm" onClick={clearFilters}>
              ✕ Effacer les filtres
            </button>
          )}
        </div>

        <div className="shop-layout">
          {/* Sidebar filters */}
          <aside className="shop-sidebar">
            <div className="filter-section">
              <h3 className="filter-title">Catégories</h3>
              <div className="filter-list">
                <button
                  className={`filter-btn ${!category ? 'active' : ''}`}
                  onClick={() => setParam('category', '')}
                >
                  ✨ Tout <span>{total}</span>
                </button>
                {categories.filter(c => c.id !== 'all').map(cat => (
                  <button
                    key={cat.id}
                    className={`filter-btn ${category === cat.id ? 'active' : ''}`}
                    onClick={() => setParam('category', cat.id)}
                  >
                    {cat.icon} {cat.name} <span>{cat.count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-section">
              <h3 className="filter-title">Prix</h3>
              <div className="price-inputs">
                <input
                  className="input" type="number" placeholder="Min €"
                  value={minPrice}
                  onChange={e => setParam('minPrice', e.target.value)}
                />
                <span>—</span>
                <input
                  className="input" type="number" placeholder="Max €"
                  value={maxPrice}
                  onChange={e => setParam('maxPrice', e.target.value)}
                />
              </div>
              <div className="price-presets">
                {[['0','50'], ['50','100'], ['100','200'], ['200','']].map(([min, max]) => (
                  <button
                    key={min+max}
                    className={`price-preset ${minPrice === min && maxPrice === max ? 'active' : ''}`}
                    onClick={() => { setParam('minPrice', min); setParam('maxPrice', max); }}
                  >
                    {max ? `${min}–${max}€` : `+${min}€`}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-section">
              <h3 className="filter-title">Autres</h3>
              <label className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={badge === 'true'}
                  onChange={e => setParam('badge', e.target.checked ? 'true' : '')}
                />
                🔥 En promotion
              </label>
            </div>
          </aside>

          {/* Products */}
          <div className="shop-main">
            {/* Sort bar */}
            <div className="sort-bar">
              <div className="sort-tabs">
                {SORTS.map(s => (
                  <button
                    key={s.value}
                    className={`sort-tab ${sort === s.value ? 'active' : ''}`}
                    onClick={() => setParam('sort', s.value)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="shop-grid">
                {[1,2,3,4,5,6].map(i => <div key={i} className="product-skeleton" style={{aspectRatio:'0.85',background:'var(--bg-2)',borderRadius:'var(--radius-lg)'}} />)}
              </div>
            ) : products.length === 0 ? (
              <div className="shop-empty">
                <span>🔍</span>
                <h3>Aucun produit trouvé</h3>
                <p>Essaie d'autres filtres ou recherche un autre terme.</p>
                <button className="btn btn-primary" onClick={clearFilters}>Voir tous les produits</button>
              </div>
            ) : (
              <div className="shop-grid">
                {products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
