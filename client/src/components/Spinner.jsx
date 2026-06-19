import React from 'react';

const Spinner = ({ size = 'medium', color = 'light', className = '' }) => {
  const sizeClass = size === 'small' ? 'spinner-small' : '';
  const colorClass = color === 'dark' ? 'spinner-dark' : '';

  return (
    <div className={`spinner ${sizeClass} ${colorClass} ${className}`}></div>
  );
};

export default Spinner;
