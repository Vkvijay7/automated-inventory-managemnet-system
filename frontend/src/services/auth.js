import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth';

const register = async (name, email, password, role) => {
  const response = await axios.post(`${API_URL}/signup`, {
    name,
    email,
    password,
    role
  });
  
  if (response.data) {
    localStorage.setItem('token', response.data.token);
  }
  
  return response.data;
};

const login = async (email, password) => {
  const response = await axios.post(`${API_URL}/login`, {
    email,
    password
  });
  
  if (response.data) {
    localStorage.setItem('token', response.data.token);
  }
  
  return response.data;
};

export default {
  register,
  login
};