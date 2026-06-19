import React, { useState, useEffect } from 'react';
import { fetchCategories, createProduct, updateProduct } from '../api';
import Spinner from './Spinner';
import toast from 'react-hot-toast';

/* 
 * ProductForm handles both creating new inventory items and 
 * updating existing ones based on the presence of editingProduct.
 */
const ProductForm = ({ onProductAdded, editingProduct, onCancelEdit }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    quantity: 0,
    categories: []
  });
  const [availableCategories, setAvailableCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const [categoriesLoading, setCategoriesLoading] = useState(false);

  // Load category options into the form on mount
  useEffect(() => {
    const loadCategories = async () => {
      setCategoriesLoading(true);
      try {
        const data = await fetchCategories();
        setAvailableCategories(data);
      } catch (err) {
        console.error('Error fetching categories:', err);
      } finally {
        setCategoriesLoading(false);
      }
    };
    loadCategories();
  }, []);


  // Sync form state with the product selected for editing
  useEffect(() => {
    if (editingProduct) {
      setFormData({
        name: editingProduct.name,
        description: editingProduct.description,
        quantity: editingProduct.quantity,
        categories: editingProduct.categories.map(c => c._id || c)
      });
      setErrors({});
    } else {
      setFormData({ name: '', description: '', quantity: 0, categories: [] });
    }
  }, [editingProduct]);


  // Performs basic client-side validation before API submission
  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (formData.quantity < 0) newErrors.quantity = 'Quantity cannot be negative';
    if (formData.categories.length === 0) newErrors.categories = 'Select at least one category';
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleCategoryChange = (categoryId) => {
    setFormData(prev => {
      const isSelected = prev.categories.includes(categoryId);
      const newCategories = isSelected
        ? prev.categories.filter(id => id !== categoryId)
        : [...prev.categories, categoryId];
      return { ...prev, categories: newCategories };
    });
    if (errors.categories) setErrors(prev => ({ ...prev, categories: '' }));
  };

  // Dispatches either a create or update request to the backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct._id, formData);
        toast.success('Product updated successfully!');
        onCancelEdit();
      } else {
        await createProduct(formData);
        toast.success('Product added successfully!');
        setFormData({ name: '', description: '', quantity: 0, categories: [] });
      }
      onProductAdded();
    } catch (err) {
      // Show each field-level validation error as a separate toast
      if (err.errors) {
        Object.values(err.errors).forEach(msg => toast.error(msg));
      } else {
        toast.error(err.message || 'Something went wrong.');
      }
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="product-form-container">
      <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Product Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={errors.name ? 'error' : ''}
          />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className={errors.description ? 'error' : ''}
          />
          {errors.description && <span className="error-text">{errors.description}</span>}
        </div>

        <div className="form-group">
          <label>Quantity</label>
          <input
            type="number"
            name="quantity"
            value={formData.quantity}
            onChange={handleChange}
            className={errors.quantity ? 'error' : ''}
          />
          {errors.quantity && <span className="error-text">{errors.quantity}</span>}
        </div>

        <div className="form-group">
          <label>Categories</label>
          <div className="category-selection">
            {categoriesLoading ? (
              <div className="inline-loader">
                <Spinner size="small" color="dark" />
                <span>Loading categories...</span>
              </div>
            ) : (
              availableCategories.map(cat => (
                <label key={cat._id} className="category-checkbox">
                  <input
                    type="checkbox"
                    checked={formData.categories.includes(cat._id)}
                    onChange={() => handleCategoryChange(cat._id)}
                  />
                  {cat.name}
                </label>
              ))
            )}
          </div>
          {errors.categories && <span className="error-text">{errors.categories}</span>}
        </div>



        <div className="button-group">
          <button type="submit" disabled={loading} className="submit-btn-with-loader">
            {loading && <Spinner size="small" className="btn-spinner" />}
            <span>
              {loading 
                ? (editingProduct ? 'Updating...' : 'Adding...') 
                : (editingProduct ? 'Update Product' : 'Add Product')}
            </span>
          </button>
          {editingProduct && (
            <button type="button" className="cancel-btn" onClick={onCancelEdit} disabled={loading}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};


export default ProductForm;
