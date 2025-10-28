import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useBuild } from '../context/BuildContext';
import api from '../services/api';
import './ProductDetail.css';

const ProductDetail = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { addToCart, isInCart, getCartItem, updateQuantity } = useCart();
  const { addToBuild, currentBuild } = useBuild();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('specs');

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  const fetchProduct = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const productData = await api.getProductById(productId);
      setProduct(productData);
      
      // Fetch related products of the same type
      const related = await api.getProducts({ 
        type: productData.type, 
        limit: 6 
      });
      setRelatedProducts(related.products.filter(p => p.id !== productId));
    } catch (err) {
      setError('Failed to load product details.');
      console.error('Error fetching product:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setQuantity(1);
  };

  const handleAddToBuild = () => {
    addToBuild(product);
  };

  const handleQuantityChange = (value) => {
    const newQuantity = parseInt(value);
    if (!isNaN(newQuantity) && newQuantity > 0) {
      setQuantity(newQuantity);
    }
  };

  const isInBuild = () => {
    return currentBuild[product?.type]?.id === product?.id;
  };

  const formatSpecs = (attrs) => {
    if (!attrs) return [];
    
    const specMap = {
      // CPU specs
      cpuSocket: 'Socket',
      cores: 'Cores',
      threads: 'Threads',
      baseClock: 'Base Clock',
      boostClock: 'Boost Clock',
      tdpW: 'TDP',
      hasIGPU: 'Integrated Graphics',
      
      // Motherboard specs
      ramType: 'RAM Type',
      ramSlots: 'RAM Slots',
      maxRamGB: 'Max RAM',
      formFactor: 'Form Factor',
      m2Slots: 'M.2 Slots',
      sataPorts: 'SATA Ports',
      
      // GPU specs
      vramGB: 'VRAM',
      vramType: 'VRAM Type',
      lengthMm: 'Length',
      slotWidth: 'Slot Width',
      displayPorts: 'DisplayPort',
      hdmiPorts: 'HDMI',
      
      // RAM specs
      capacityGB: 'Capacity',
      modules: 'Modules',
      speed: 'Speed',
      cl: 'CAS Latency',
      rgb: 'RGB Lighting',
      
      // Storage specs
      storageType: 'Type',
      interface: 'Interface',
      readSpeed: 'Read Speed',
      writeSpeed: 'Write Speed',
      
      // PSU specs
      wattage: 'Wattage',
      efficiency: 'Efficiency',
      modular: 'Modularity',
      
      // Case specs
      gpuMaxLengthMm: 'Max GPU Length',
      cpuCoolerMaxHeightMm: 'Max Cooler Height',
      
      // Cooler specs
      coolerType: 'Type',
      height: 'Height',
      tdpRating: 'TDP Rating',
      radiatorSize: 'Radiator Size',
      fanSize: 'Fan Size',
      fans: 'Number of Fans'
    };
    
    return Object.entries(attrs).map(([key, value]) => {
      const label = specMap[key] || key;
      let displayValue = value;
      
      // Format specific values
      if (key === 'hasIGPU' || key === 'rgb') {
        displayValue = value ? 'Yes' : 'No';
      } else if (key === 'baseClock' || key === 'boostClock') {
        displayValue = `${value} GHz`;
      } else if (key === 'tdpW' || key === 'wattage' || key === 'tdpRating') {
        displayValue = `${value}W`;
      } else if (key === 'maxRamGB' || key === 'capacityGB' || key === 'vramGB') {
        displayValue = `${value}GB`;
      } else if (key === 'speed') {
        displayValue = `${value} MHz`;
      } else if (key === 'lengthMm' || key === 'gpuMaxLengthMm' || key === 'cpuCoolerMaxHeightMm' || key === 'height' || key === 'radiatorSize') {
        displayValue = `${value}mm`;
      } else if (key === 'readSpeed' || key === 'writeSpeed') {
        displayValue = `${value} MB/s`;
      } else if (key === 'fanSize') {
        displayValue = `${value}mm`;
      } else if (key === 'pcieSlots') {
        displayValue = value.map(slot => `${slot.count}x PCIe ${slot.gen} ${slot.type}`).join(', ');
      } else if (key === 'pcieConnectors') {
        displayValue = value.join(', ');
      } else if (key === 'formFactorSupport') {
        displayValue = value.join(', ');
      } else if (key === 'socketSupport') {
        displayValue = value.join(', ');
      }
      
      return { label, value: displayValue };
    });
  };

  if (loading) {
    return (
      <div className="product-detail loading">
        <div className="spinner"></div>
        <p>Loading product details...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-detail error">
        <p>{error || 'Product not found'}</p>
        <button onClick={() => navigate('/products')}>Back to Products</button>
      </div>
    );
  }

  const cartItem = getCartItem(product.id);
  const inCart = isInCart(product.id);

  return (
    <div className="product-detail">
      <div className="breadcrumb">
        <a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }}>Home</a>
        <span>/</span>
        <a href="/products" onClick={(e) => { e.preventDefault(); navigate('/products'); }}>Products</a>
        <span>/</span>
        <a href={`/products?type=${product.type}`} onClick={(e) => { e.preventDefault(); navigate(`/products?type=${product.type}`); }}>{product.type}</a>
        <span>/</span>
        <span>{product.name}</span>
      </div>

      <div className="product-detail-content">
        <div className="product-images">
          <div className="image-gallery">
            <div className="main-image">
              <img 
                src={product.images?.[selectedImage] || '/placeholder.png'} 
                alt={product.name} 
              />
            </div>
            {product.images?.length > 1 && (
              <div className="image-thumbnails">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                    onClick={() => setSelectedImage(index)}
                  >
                    <img src={image} alt={`${product.name} ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="product-info-section">
          <div className="product-header">
            <span className="product-type">{product.type}</span>
            <h1>{product.name}</h1>
            <p className="product-brand">by {product.brand}</p>
          </div>

          <div className="product-description">
            <p>{product.description}</p>
          </div>

          <div className="product-price-section">
            <div className="price">${product.price}</div>
            <div className="stock-status">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              In Stock
            </div>
          </div>

          <div className="product-actions">
            {!inCart ? (
              <div className="add-to-cart-section">
                <div className="quantity-selector">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => handleQuantityChange(e.target.value)}
                    min="1"
                  />
                  <button onClick={() => setQuantity(quantity + 1)}>
                    +
                  </button>
                </div>
                <button className="btn-primary" onClick={handleAddToCart}>
                  Add to Cart
                </button>
              </div>
            ) : (
              <div className="in-cart-section">
                <p className="in-cart-message">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  {cartItem.quantity} in cart
                </p>
                <button 
                  className="btn-secondary" 
                  onClick={() => navigate('/cart')}
                >
                  View Cart
                </button>
              </div>
            )}
            
            <button 
              className={`btn-build ${isInBuild() ? 'in-build' : ''}`}
              onClick={handleAddToBuild}
              disabled={isInBuild()}
            >
              {isInBuild() ? 'In Current Build' : 'Add to PC Build'}
            </button>
          </div>

          <div className="product-highlights">
            <h3>Key Features</h3>
            <ul>
              {formatSpecs(product.attrs).slice(0, 5).map((spec, index) => (
                <li key={index}>
                  <strong>{spec.label}:</strong> {spec.value}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="product-details-tabs">
        <div className="tabs-header">
          <button 
            className={`tab ${activeTab === 'specs' ? 'active' : ''}`}
            onClick={() => setActiveTab('specs')}
          >
            Specifications
          </button>
          <button 
            className={`tab ${activeTab === 'compatibility' ? 'active' : ''}`}
            onClick={() => setActiveTab('compatibility')}
          >
            Compatibility
          </button>
          <button 
            className={`tab ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            Reviews
          </button>
        </div>

        <div className="tabs-content">
          {activeTab === 'specs' && (
            <div className="specs-tab">
              <h3>Full Specifications</h3>
              <div className="specs-grid">
                {formatSpecs(product.attrs).map((spec, index) => (
                  <div key={index} className="spec-item">
                    <span className="spec-label">{spec.label}</span>
                    <span className="spec-value">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'compatibility' && (
            <div className="compatibility-tab">
              <h3>Compatibility Information</h3>
              {product.type === 'CPU' && (
                <p>This CPU uses the {product.attrs.cpuSocket} socket. Make sure your motherboard supports this socket type.</p>
              )}
              {product.type === 'Motherboard' && (
                <div>
                  <p>This motherboard supports:</p>
                  <ul>
                    <li>CPU Socket: {product.attrs.cpuSocket}</li>
                    <li>RAM Type: {product.attrs.ramType}</li>
                    <li>Form Factor: {product.attrs.formFactor}</li>
                  </ul>
                </div>
              )}
              {product.type === 'GPU' && (
                <p>This GPU requires {product.attrs.tdpW}W of power and is {product.attrs.lengthMm}mm long. Ensure your PSU and case can accommodate it.</p>
              )}
              {product.type === 'RAM' && (
                <p>This is {product.attrs.ramType} memory. Ensure your motherboard supports {product.attrs.ramType}.</p>
              )}
              {product.type === 'PSU' && (
                <p>This {product.attrs.wattage}W power supply can support systems with total power draw up to approximately {Math.floor(product.attrs.wattage * 0.8)}W.</p>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="reviews-tab">
              <h3>Customer Reviews</h3>
              <p className="no-reviews">No reviews yet. Be the first to review this product!</p>
            </div>
          )}
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="related-products">
          <h3>Related Products</h3>
          <div className="related-grid">
            {relatedProducts.map(related => (
              <div 
                key={related.id} 
                className="related-card"
                onClick={() => navigate(`/product/${related.id}`)}
              >
                <div className="related-image">
                  <img src={related.images?.[0] || '/placeholder.png'} alt={related.name} />
                </div>
                <div className="related-info">
                  <h4>{related.name}</h4>
                  <p className="related-brand">{related.brand}</p>
                  <p className="related-price">${related.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
