import React, { useState, useEffect } from 'react';
import ProductForm from './components/ProductForm';
import ProductTable from './components/ProductTable';
import Filters from './components/Filters';
import Pagination from './components/Pagination';
import { fetchProducts } from './api';
import Spinner from './components/Spinner';
import { Toaster } from 'react-hot-toast';


/**
 * Main application component.
 * Orchestrates the global state for the inventory system, including
 * products, filtering criteria, and the currently active edit session.
 */
function App() {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({ search: '', categories: [] });
  const [loading, setLoading] = useState(false);
  const [currentEditProduct, setCurrentEditProduct] = useState(null);

  // Syncs the product list based on current page and active filters
  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await fetchProducts(page, filters.search, filters.categories);
      setProducts(data.products);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error('Error loading products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [page, filters]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPage(1); // Reset to first page on filter change
  };

  const handleEditProduct = (product) => {
    setCurrentEditProduct(product);
  };

  const handleCancelEdit = () => {
    setCurrentEditProduct(null);
  };


  return (
    <div className="app-container">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { fontSize: '0.9rem', borderRadius: '8px' },
          success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
      <header>
        <h1>Product Inventory System</h1>
      </header>

      <main>
        <div className="sidebar">
          <ProductForm
            onProductAdded={loadProducts}
            editingProduct={currentEditProduct}
            onCancelEdit={handleCancelEdit}
          />
        </div>

        <div className="content">
          <Filters onFilterChange={handleFilterChange} />

          {loading ? (
            <div className="loading-overlay">
              <Spinner color="dark" />
              <p>Fetching inventory...</p>
            </div>
          ) : (
            <>
              <ProductTable
                products={products}
                onProductDeleted={loadProducts}
                onProductEdit={handleEditProduct}
              />
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </main>
    </div>
  );
}


export default App;
