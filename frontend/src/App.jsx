import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { BuildProvider } from './context/BuildContext';
import ProductsDirectory from './components/ProductsDirectory';
import ProductDetail from './components/ProductDetail';
import HomePage from './components/HomePage';
import Navigation from './components/Navigation';
import CartDrawer from './components/CartDrawer';
import FloatingVoiceChat from './components/FloatingVoiceChat';
import './App.css';

// Component to handle routing logic
function AppContent() {
  const location = useLocation();

  // Get current view from pathname
  const getCurrentView = () => {
    const path = location.pathname;
    if (path === '/products' || path.startsWith('/product/')) return 'products';
    if (path === '/build') return 'build';
    return 'home';
  };

  return (
    <div className="app">
      <Navigation currentView={getCurrentView()} />
      <FloatingVoiceChat />
      <CartDrawer />
      
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route 
          path="/products" 
          element={
            <div style={{ marginTop: '64px' }}>
              <ProductsDirectory />
            </div>
          } 
        />
        <Route 
          path="/product/:productId" 
          element={
            <div style={{ marginTop: '64px' }}>
              <ProductDetail />
            </div>
          } 
        />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <CartProvider>
        <BuildProvider>
          <AppContent />
        </BuildProvider>
      </CartProvider>
    </Router>
  );
}

export default App;