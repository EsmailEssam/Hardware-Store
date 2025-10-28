import React from 'react';
import { useNavigate } from 'react-router-dom';
import './HomePage.css';

const HomePage = () => {
  const navigate = useNavigate();

  const categories = [
    { id: 'cpu', name: 'Processors', icon: '🧠', description: 'Latest CPUs from Intel and AMD' },
    { id: 'gpu', name: 'Graphics Cards', icon: '🎮', description: 'High-performance GPUs for gaming' },
    { id: 'motherboard', name: 'Motherboards', icon: '🔌', description: 'Feature-rich motherboards' },
    { id: 'ram', name: 'Memory', icon: '💾', description: 'Fast DDR4 and DDR5 RAM' },
    { id: 'storage', name: 'Storage', icon: '💿', description: 'NVMe SSDs and HDDs' },
    { id: 'psu', name: 'Power Supplies', icon: '⚡', description: 'Reliable and efficient PSUs' },
    { id: 'case', name: 'Cases', icon: '🖥️', description: 'Stylish PC cases' },
    { id: 'cooler', name: 'Cooling', icon: '❄️', description: 'Air and liquid coolers' }
  ];

  const features = [
    {
      title: 'AI-Powered Assistant',
      description: 'Get personalized PC building recommendations from our voice assistant',
      icon: '🤖'
    },
    {
      title: 'Compatibility Check',
      description: 'Ensure all your components work perfectly together',
      icon: '✅'
    },
    {
      title: 'Build Guides',
      description: 'Step-by-step instructions for building your PC',
      icon: '📚'
    },
    {
      title: 'Expert Support',
      description: '24/7 customer support for all your questions',
      icon: '💬'
    }
  ];

  return (
    <main className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background">
          <div className="hero-pattern"></div>
        </div>
        <div className="hero-content">
          <h1>Build Your Dream PC</h1>
          <p className="hero-subtitle">
            Premium components, expert guidance, and AI-powered assistance
          </p>
          <div className="hero-buttons">
            <button 
              className="primary-button"
              onClick={() => navigate('/products')}
            >
              Shop Components
            </button>
            <button 
              className="secondary-button"
              onClick={() => navigate('/build')}
            >
              PC Builder
            </button>
          </div>
          <div className="hero-features">
            <div className="hero-feature">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span>Free Shipping</span>
            </div>
            <div className="hero-feature">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span>30-Day Returns</span>
            </div>
            <div className="hero-feature">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span>2-Year Warranty</span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <div className="section-header">
            <h2>Shop by Category</h2>
            <p>Find the perfect components for your build</p>
          </div>
          <div className="categories-grid">
            {categories.map(category => (
              <div 
                key={category.id}
                className="category-card"
                onClick={() => navigate(`/products?type=${category.name.replace(' ', '')}`)}
              >
                <div className="category-icon">{category.icon}</div>
                <h3>{category.name}</h3>
                <p>{category.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2>Why Choose TechHaven</h2>
            <p>We make PC building easy and enjoyable</p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Build?</h2>
            <p>Our AI assistant is here to help you create the perfect PC</p>
            <button 
              className="cta-button"
              onClick={() => {
                // Trigger voice assistant
                const voiceBtn = document.querySelector('.voice-assistant-button');
                if (voiceBtn) voiceBtn.click();
              }}
            >
              Talk to Our AI Assistant
            </button>
          </div>
        </div>
      </section>

      {/* Popular Products Section */}
      <section className="popular-section">
        <div className="container">
          <div className="section-header">
            <h2>Popular This Week</h2>
            <button 
              className="view-all-btn"
              onClick={() => navigate('/products')}
            >
              View All Products →
            </button>
          </div>
          <div className="popular-notice">
            <p>Loading popular products...</p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default HomePage;