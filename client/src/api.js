const API_URL = 'http://localhost:5000/api';

export const fetchCategories = async () => {
  const res = await fetch(`${API_URL}/categories`);
  if (!res.ok) throw new Error('Failed to fetch categories');
  const json = await res.json();
  return json.data;
};

export const fetchProducts = async (page = 1, search = '', categories = []) => {
  const query = new URLSearchParams({
    page,
    search,
    categories: categories.join(',')
  });
  const res = await fetch(`${API_URL}/products?${query}`);
  if (!res.ok) throw new Error('Failed to fetch products');
  const json = await res.json();
  return {
    products: json.data,
    totalPages: json.pagination.totalPages
  };
};

export const createProduct = async (productData) => {
  const res = await fetch(`${API_URL}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(productData)
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || 'Failed to create product');
    err.errors = data.errors;
    throw err;
  }
  return data;
};


export const deleteProduct = async (productId) => {
  const res = await fetch(`${API_URL}/products/${productId}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Failed to delete product');
  return res.json();
};

export const updateProduct = async (productId, productData) => {
  const res = await fetch(`${API_URL}/products/${productId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(productData)
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || 'Failed to update product');
    err.errors = data.errors;
    throw err;
  }
  return data;
};

