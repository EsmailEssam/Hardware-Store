import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useBuild } from '../context/BuildContext';
import './Navigation.css';

const Navigation = ({ currentView }) => {
  const location = useLocation();
  const { getCartItemCount, openCart } = useCart();
  const { currentBuild } = useBuild();
  
  const cartCount = getCartItemCount();
  const buildCount = Object.keys(currentBuild).length;

  return (
    <nav className="navigation">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
            <path d="M9 3v6h6V3m-6 0H3v6h6V3zm0 0h6m0 0h6v6h-6V3zM9 15v6H3v-6h6zm0 0h6v6H9v-6zm0 0V9m6 6h6v6h-6v-6zm0 0V9" stroke="currentColor" strokeWidth="2"/>
          </svg>
          <span>TechHaven</span>
        </Link>
        
        <div className="nav-links">
          <Link 
            to="/"
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Home
          </Link>
          
          <Link 
            to="/products"
            className={`nav-link ${location.pathname.includes('/product') ? 'active' : ''}`}
          >
            Products
          </Link>

          <Link 
            to="/build"
            className={`nav-link ${location.pathname === '/build' ? 'active' : ''}`}
          >
            PC Builder
            {buildCount > 0 && (
              <span className="nav-badge">{buildCount}</span>
            )}
          </Link>
        </div>
        
        <div className="nav-actions">
          <button className="nav-icon-btn" title="Search">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
          
          <button 
            className="nav-icon-btn cart-btn" 
            onClick={openCart}
            title="Shopping Cart"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17M17 13v8m0-8l2.293 2.293c.63.63.184 1.707-.707 1.707H5.414M17 21a2 2 0 100-4 2 2 0 000 4zM9 21a2 2 0 100-4 2 2 0 000 4z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            {cartCount > 0 && (
              <span className="cart-count">{cartCount}</span>
            )}
          </button>
          
          <button className="nav-icon-btn" title="Account">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;