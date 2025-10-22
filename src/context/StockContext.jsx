// src/context/StockContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from '../config/axios';
import { useAuth } from './AuthContext';

const StockContext = createContext();

export const useStock = () => {
  const context = useContext(StockContext);
  if (!context) {
    throw new Error('useStock must be used within a StockProvider');
  }
  return context;
};

export const StockProvider = ({ children }) => {
  const [stock, setStock] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { isAuthenticated, isInitialized } = useAuth();

  const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/stock`;

  // Fetch stock from backend
  const fetchStock = async (page = 1, limit = 100) => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/allStocks`);
      
      // Transform the API response to match your application's data structure
      const fetchedStock = response.data.data.data.map(item => ({
        id: item.id || item._id,
        name: item.name,
        description: item.description,
        variants: item.variants.map(variant => ({
          variant_id: variant.id || variant._id,
          variant_name: variant.variant_name,
          name: variant.variant_name, // For compatibility
          price: variant.price,
          stock_value: variant.stock_value,
          quantity: variant.quantity
        }))
      }));
      
      setStock(fetchedStock);
      setError('');
      return fetchedStock;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch stock data';
      setError(errorMessage);
      console.error('Error fetching stock:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Add item to stock and sync with backend
  const addItem = async (item) => {
    try {
      setLoading(true);
      const response = await axios.post(`${API_BASE_URL}/addStock`, item);
      
      // Refetch stock to get the latest data including the new item
      await fetchStock();
      
      setError('');
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to add item';
      setError(errorMessage);
      console.error('Error adding item:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Update item in stock and sync with backend
  const updateItem = async (id, updatedItem) => {
    try {
      setLoading(true);
  
      // Sync with backend
      await axios.post(`${API_BASE_URL}/editStock/${id}`, updatedItem);
      
      // Refetch to ensure consistency
      await fetchStock();
      
      setError('');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to update item';
      setError(errorMessage);
      console.error('Error updating item:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Delete item from stock and sync with backend
  const deleteItem = async (id) => {
    try {
      setLoading(true);
      // Sync with backend
      await axios.post(`${API_BASE_URL}/deleteStock/${id}`);
      
      // Refetch to get updated stock
      await fetchStock();
      
      setError('');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to delete item';
      setError(errorMessage);
      console.error('Error deleting item:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Refresh stock data (useful after bill generation)
  const refreshStock = async () => {
    await fetchStock();
  };

  // Initialize stock on component mount
  useEffect(() => {
    if(isAuthenticated && isInitialized) {
      fetchStock();
    }
  }, [isAuthenticated, isInitialized]);

  const value = {
    stock,
    loading,
    error,
    setStock,
    addItem,
    updateItem,
    deleteItem,
    refreshStock, // Only refresh, don't update stock manually
    fetchStock,
  };

  return (
    <StockContext.Provider value={value}>
      {children}
    </StockContext.Provider>
  );
};