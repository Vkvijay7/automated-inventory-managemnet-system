import axios from 'axios';

const API_URL = 'http://localhost:5000/api/products';

// Remove the token from module level and get it fresh for each request
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  
  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };
};

const getProducts = async () => {
  const response = await axios.get(API_URL, getAuthHeader());
  return response.data;
};

const getProductById = async (id) => {
  const response = await axios.get(`${API_URL}/${id}`, getAuthHeader());
  return response.data;
};

const updateStock = async (productId, action, quantity) => {
  const token = localStorage.getItem('token');
  console.log(token)
  const response = await axios.put(
    `${API_URL}/${productId}/stock`,
    { action, quantity },
    getAuthHeader()
  );
  return response.data;
};

const getTopProducts = async () => {
  const response = await axios.get(
    'http://localhost:5000/api/analytics/top-products',
    getAuthHeader()
  );
  return response.data;
};

export const getRestockRecommendations = async () => {
  const response = await axios.get('http://localhost:5000/api/analytics/recommendations');
  return response.data;
};

export {
  getProducts,
  getProductById,
  updateStock,
  getTopProducts
};