// src/config/axios.js
import axios from 'axios';

// Set base URL
axios.defaults.baseURL = import.meta.env.VITE_API_BASE_URL;

// Important: Set withCredentials to true for all requests
// This ensures cookies (including httpOnly refreshToken) are sent with requests
axios.defaults.withCredentials = true;

export default axios;