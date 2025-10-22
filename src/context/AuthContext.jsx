// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import axiosInstance from '../config/axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [isInitialized, setIsInitialized] = useState(false);

  const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/auth`;

  // Set up axios interceptor for token
  useEffect(() => {
    let requestInterceptor;
    let responseInterceptor;

    const setupInterceptors = () => {
      // Request interceptor to add token
      requestInterceptor = axiosInstance.interceptors.request.use(
        (config) => {
          if (token && !config.url.includes('/auth/')) {
            config.headers.Authorization = `Bearer ${token}`;
          }
          return config;
        },
        (error) => {
          return Promise.reject(error);
        }
      );

      // Response interceptor to handle token refresh
      responseInterceptor = axiosInstance.interceptors.response.use(
        (response) => response,
        async (error) => {
          const originalRequest = error.config;

          if (error.response?.status === 401 && 
              !originalRequest._retry && 
              !originalRequest.url.includes('/auth/refreshToken')) {
            originalRequest._retry = true;

            try {
              const response = await axiosInstance.post(`${API_BASE_URL}/refreshToken`, {}, {
                withCredentials: true
              });
              
              const newToken = response.data.accessToken;
              setToken(newToken);
              localStorage.setItem('token', newToken);
              
              // Retry the original request with new token
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return axiosInstance(originalRequest);
            } catch (refreshError) {
              // Refresh failed, logout user
              await logout();
              return Promise.reject(refreshError);
            }
          }
          return Promise.reject(error);
        }
      );
    };

    setupInterceptors();

    return () => {
      if (requestInterceptor) {
        axiosInstance.interceptors.request.eject(requestInterceptor);
      }
      if (responseInterceptor) {
        axiosInstance.interceptors.response.eject(responseInterceptor);
      }
    };
  }, [token]);

  // Check if user is authenticated on app load
  useEffect(() => {
    const checkAuth = async () => {
      const savedToken = localStorage.getItem('token');
      
      if (!savedToken) {
        setLoading(false);
        setIsInitialized(true);
        return;
      }

      setToken(savedToken);
      
      try {
        // Try to validate the token by making a simple API call
        const response = await axiosInstance.get(`${API_BASE_URL}/validate`, {
          headers: { Authorization: `Bearer ${savedToken}` }
        });
        
        if (response.data.success) {
          setUser(response.data.user);
        } else {
          throw new Error('Token validation failed');
        }
      } catch (error) {
        console.log('Token validation failed:', error);
        // Token is invalid, clear it
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
        setIsInitialized(true);
      }
    };

    checkAuth();
  }, []);

  const login = async (username, password) => {
    try {
      const response = await axiosInstance.post(`${API_BASE_URL}/login`, {
        username,
        password
      });

      const { accessToken, user: userData } = response.data;

      // Store access token in localStorage
      localStorage.setItem('token', accessToken);
      setToken(accessToken);
      setUser(userData || { username: 'Admin' });

      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const logout = async () => {
    try {
      // Call logout endpoint if you have one
      if (token) {
        await axiosInstance.post(`${API_BASE_URL}/logout`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear frontend storage
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
    }
  };

  const value = {
    user,
    token,
    login,
    logout,
    loading,
    isInitialized, // Add this to know when auth is fully set up
    isAuthenticated: !!token && !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};