import React, { useState } from 'react';
import Spinner from './Spinner';
import { deleteProduct } from '../api';

/* 
 * ProductTable component displays the inventory list in a responsive table.
 * Handles product deletion via the API and coordination of product editing.
 */
const ProductTable = ({ products, onProductDeleted, onProductEdit }) => {
  const [deletingId, setDeletingId] = useState(null);

  // Handles product deletion with a user confirmation prompt
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setDeletingId(id);
      try {
        await deleteProduct(id);
        onProductDeleted();
      } catch (err) {
        alert('Failed to delete product: ' + err.message);
      } finally {
        setDeletingId(null);
      }
    }
  };


  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Product Name</th>
            <th>Categories</th>
            <th>Quantity</th>
            <th>Date Added</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map(product => (
            <tr key={product._id}>
              <td className="product-name">
                <div className="name-bold">{product.name}</div>
                <div className="desc-small">{product.description}</div>
              </td>
              <td>
                <div className="badges">
                  {product.categories.map(cat => (
                    <span key={cat._id} className="badge">{cat.name}</span>
                  ))}
                </div>
              </td>
              <td>{product.quantity}</td>
              <td>{new Date(product.createdAt).toLocaleDateString()}</td>
              <td className="actions-cell">
                <button 
                  className="icon-btn edit-btn" 
                  onClick={() => onProductEdit(product)}
                  title="Edit Product"
                  disabled={!!deletingId}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4" /><path d="M13.5 6.5l4 4" /></svg>
                </button>
                <button 
                  className="icon-btn delete-btn" 
                  onClick={() => handleDelete(product._id)}
                  title="Delete Product"
                  disabled={!!deletingId}
                >
                  {deletingId === product._id ? (
                    <Spinner size="small" />
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>
                  )}
                </button>
              </td>
            </tr>
          ))}


          {products.length === 0 && (
            <tr>
              <td colSpan="5" className="empty-message">No products found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ProductTable;
