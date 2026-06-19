import React, { useState, useEffect } from 'react';
import { fetchCategories } from '../api';

const Filters = ({ onFilterChange }) => {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await fetchCategories();
        setCategories(data);
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    loadCategories();
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);
    onFilterChange({ search: value, categories: selectedCategories });
  };

  const handleCategoryToggle = (categoryId) => {
    const updated = selectedCategories.includes(categoryId)
      ? selectedCategories.filter(id => id !== categoryId)
      : [...selectedCategories, categoryId];
    setSelectedCategories(updated);
    onFilterChange({ search, categories: updated });
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedCategories([]);
    onFilterChange({ search: '', categories: [] });
  };

  return (
    <div className="filters-container">
      <div className="filter-group">
        <label>Search Products</label>
        <input
          type="text"
          placeholder="Search by name..."
          value={search}
          onChange={handleSearchChange}
        />
      </div>

      <div className="filter-group">
        <label>Filter by Category</label>
        <div className="filter-categories">
          {categories.map(cat => (
            <button
              key={cat._id}
              className={`filter-pill ${selectedCategories.includes(cat._id) ? 'active' : ''}`}
              onClick={() => handleCategoryToggle(cat._id)}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {(search || selectedCategories.length > 0) && (
        <button className="clear-btn" onClick={clearFilters}>Clear Filters</button>
      )}
    </div>
  );
};

export default Filters;
