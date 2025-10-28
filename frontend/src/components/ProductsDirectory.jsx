import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useBuild } from '../context/BuildContext';
import api from '../services/api';
import './ProductsDirectory.css';

const ProductsDirectory = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addToCart, isInCart } = useCart();
  const { addToBuild, currentBuild } = useBuild();
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    type: '',
    brand: '',
    min_price: '',
    max_price: '',
    search: ''
  });
  const [productTypes, setProductTypes] = useState([]);
  const [brands, setBrands] = useState([]);
  const [viewMode, setViewMode] = useState('grid'); // grid or list

  // Read URL parameters and update filters
  useEffect(() => {
    const urlType = searchParams.get('type') || '';
    const urlBrand = searchParams.get('brand') || '';
    const urlMinPrice = searchParams.get('min_price') || '';
    const urlMaxPrice = searchParams.get('max_price') || '';
    const urlSearch = searchParams.get('search') || '';

    // Only update if URL params are different from current filters
    setFilters(prev => {
      if (
        prev.type === urlType &&
        prev.brand === urlBrand &&
        prev.min_price === urlMinPrice &&
        prev.max_price === urlMaxPrice &&
        prev.search === urlSearch
      ) {
        return prev; // No change, don't update
      }
      
      return {
        type: urlType,
        brand: urlBrand,
        min_price: urlMinPrice,
        max_price: urlMaxPrice,
        search: urlSearch
      };
    });
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
    fetchMetadata();
  }, [filters]);

  const fetchMetadata = async () => {
    try {
      const [typesRes, brandsRes] = await Promise.all([
        api.getProductTypes(),
        api.getBrands()
      ]);
      setProductTypes(typesRes);
      setBrands(brandsRes);
    } catch (err) {
      console.error('Error fetching metadata:', err);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.getProducts(filters);
      setProducts(response.products || []);
    } catch (err) {
      setError('Failed to load products. Please try again.');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => {
      const newFilters = { ...prev, [key]: value };
      
      // Update URL with new filters
      const params = new URLSearchParams();
      if (newFilters.type) params.set('type', newFilters.type);
      if (newFilters.brand) params.set('brand', newFilters.brand);
      if (newFilters.min_price) params.set('min_price', newFilters.min_price);
      if (newFilters.max_price) params.set('max_price', newFilters.max_price);
      if (newFilters.search) params.set('search', newFilters.search);
      
      navigate(`/products?${params.toString()}`, { replace: true });
      
      return newFilters;
    });
  };

  const clearFilters = () => {
    setFilters({
      type: '',
      brand: '',
      min_price: '',
      max_price: '',
      search: ''
    });
    navigate('/products', { replace: true });
  };

  const handleAddToCart = (product, e) => {
    e.stopPropagation();
    addToCart(product);
  };

  const handleAddToBuild = (product, e) => {
    e.stopPropagation();
    addToBuild(product);
  };

  const handleProductClick = (productId) => {
    navigate(`/product/${productId}`);
  };

  const isInBuild = (product) => {
    return currentBuild[product.type]?.id === product.id;
  };

  return (
    <div className="products-directory">
      <div className="directory-header">
        <h1>PC Components</h1>
        <p>Build your perfect PC with our selection of high-quality components</p>
      </div>

      <div className="filters-section">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search products..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>

        <div className="filter-controls">
          <select 
            value={filters.type} 
            onChange={(e) => handleFilterChange('type', e.target.value)}
          >
            <option value="">All Types</option>
            {productTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>

          <select 
            value={filters.brand} 
            onChange={(e) => handleFilterChange('brand', e.target.value)}
          >
            <option value="">All Brands</option>
            {brands.map(brand => (
              <option key={brand} value={brand}>{brand}</option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Min Price"
            value={filters.min_price}
            onChange={(e) => handleFilterChange('min_price', e.target.value)}
          />

          <input
            type="number"
            placeholder="Max Price"
            value={filters.max_price}
            onChange={(e) => handleFilterChange('max_price', e.target.value)}
          />

          <button className="clear-filters" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>

        <div className="view-controls">
          <button 
            className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" fill="currentColor"/>
            </svg>
          </button>
          <button 
            className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </div>

      {loading && (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading products...</p>
        </div>
      )}

      {error && (
        <div className="error-state">
          <p>{error}</p>
          <button onClick={fetchProducts}>Try Again</button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <p>No products found</p>
          <p className="empty-hint">Try adjusting your filters</p>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div className={`products-grid ${viewMode}`}>
          {products.map(product => (
            <div 
              key={product.id} 
              className="product-card"
              onClick={() => handleProductClick(product.id)}
            >
              <div className="product-image">
                <img src={product.images?.[0] || '/placeholder.png'} alt={product.name} />
                <div className="product-badges">
                  {isInBuild(product) && (
                    <span className="badge badge-build">In Build</span>
                  )}
                  {isInCart(product.id) && (
                    <span className="badge badge-cart">In Cart</span>
                  )}
                </div>
              </div>
              
              <div className="product-info">
                <div className="product-type">{product.type}</div>
                <h3>{product.name}</h3>
                <p className="product-brand">{product.brand}</p>
                <p className="product-description">{product.description}</p>
                
                <div className="product-specs">
                  {product.type === 'CPU' && product.attrs && (
                    <>
                      <span>{product.attrs.cores} cores</span>
                      <span>{product.attrs.baseClock} GHz</span>
                    </>
                  )}
                  {product.type === 'GPU' && product.attrs && (
                    <>
                      <span>{product.attrs.vramGB}GB {product.attrs.vramType}</span>
                      <span>{product.attrs.tdpW}W TDP</span>
                    </>
                  )}
                  {product.type === 'RAM' && product.attrs && (
                    <>
                      <span>{product.attrs.capacityGB}GB</span>
                      <span>{product.attrs.speed} MHz</span>
                    </>
                  )}
                  {product.type === 'Storage' && product.attrs && (
                    <>
                      <span>{product.attrs.capacityGB}GB</span>
                      <span>{product.attrs.storageType}</span>
                    </>
                  )}
                </div>
                
                <div className="product-footer">
                  <div className="product-price">${product.price}</div>
                  <div className="product-actions">
                    <button 
                      className="btn-add-build"
                      onClick={(e) => handleAddToBuild(product, e)}
                      disabled={isInBuild(product)}
                      title="Add to PC Build"
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path d="M9 3v6h6V3m-6 0H3v6h6V3zm0 0h6m0 0h6v6h-6V3zM9 15v6H3v-6h6zm0 0h6v6H9v-6zm0 0V9m6 6h6v6h-6v-6zm0 0V9" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </button>
                    <button 
                      className="btn-add-cart"
                      onClick={(e) => handleAddToCart(product, e)}
                      title="Add to Cart"
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17M17 13v8m0-8l2.293 2.293c.63.63.184 1.707-.707 1.707H5.414M17 21a2 2 0 100-4 2 2 0 000 4zM9 21a2 2 0 100-4 2 2 0 000 4z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductsDirectory;
