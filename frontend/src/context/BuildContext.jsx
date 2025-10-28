import React, { createContext, useContext, useState, useEffect } from 'react';

const BuildContext = createContext();

export const useBuild = () => {
  const context = useContext(BuildContext);
  if (!context) {
    throw new Error('useBuild must be used within a BuildProvider');
  }
  return context;
};

export const BuildProvider = ({ children }) => {
  const [currentBuild, setCurrentBuild] = useState({});
  const [compatibilityResult, setCompatibilityResult] = useState(null);
  const [isCompatibilityModalOpen, setIsCompatibilityModalOpen] = useState(false);

  // Load build from localStorage on mount
  useEffect(() => {
    const savedBuild = localStorage.getItem('techHavenBuild');
    if (savedBuild) {
      try {
        setCurrentBuild(JSON.parse(savedBuild));
      } catch (error) {
        console.error('Error loading build from localStorage:', error);
      }
    }
  }, []);

  // Save build to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('techHavenBuild', JSON.stringify(currentBuild));
  }, [currentBuild]);

  const addToBuild = (product) => {
    setCurrentBuild(prev => ({
      ...prev,
      [product.type]: product
    }));
  };

  const removeFromBuild = (productType) => {
    setCurrentBuild(prev => {
      const newBuild = { ...prev };
      delete newBuild[productType];
      return newBuild;
    });
  };

  const clearBuild = () => {
    setCurrentBuild({});
    setCompatibilityResult(null);
  };

  const getBuildTotal = () => {
    return Object.values(currentBuild).reduce((total, product) => total + product.price, 0);
  };

  const getBuildPartIds = () => {
    return Object.values(currentBuild).map(product => product.id);
  };


  const openCompatibilityModal = () => {
    setIsCompatibilityModalOpen(true);
  };

  const closeCompatibilityModal = () => {
    setIsCompatibilityModalOpen(false);
  };

  const value = {
    currentBuild,
    compatibilityResult,
    isCompatibilityModalOpen,
    addToBuild,
    removeFromBuild,
    clearBuild,
    getBuildTotal,
    getBuildPartIds,
    openCompatibilityModal,
    closeCompatibilityModal
  };

  return <BuildContext.Provider value={value}>{children}</BuildContext.Provider>;
};
