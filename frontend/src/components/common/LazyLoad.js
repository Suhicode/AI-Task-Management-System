import React, { Suspense } from 'react';
import LoadingSpinner from './LoadingSpinner';

/**
 * A higher-order component for lazy loading components with Suspense
 * @param {Function} importComponent - The component to lazy load
 * @param {Object} options - Options for the lazy loaded component
 * @param {React.Component} options.fallback - Fallback component to show while loading
 * @returns {React.Component} - Lazy loaded component wrapped in Suspense
 */
const lazyLoad = (importComponent, { fallback = <LoadingSpinner /> } = {}) => {
  const LazyComponent = React.lazy(importComponent);
  
  return (props) => (
    <Suspense fallback={fallback}>
      <LazyComponent {...props} />
    </Suspense>
  );
};

export default lazyLoad;
