// src/context/BillContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import axiosInstance from '../config/axios';
import { useAuth } from './AuthContext';

const BillContext = createContext();

export const useBills = () => {
  const context = useContext(BillContext);
  if (!context) {
    throw new Error('useBills must be used within a BillProvider');
  }
  return context;
};

export const BillProvider = ({ children }) => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });
  
  const { isAuthenticated, isInitialized, token } = useAuth();

  const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/bill`;

  // Fetch bills from backend with filters and pagination
  const fetchBills = async (page = 1, limit = 10, search = '', startDate = '', endDate = '') => {
    // Don't attempt to fetch if not authenticated
    if (!isAuthenticated || !token) {
      console.log('Not authenticated, skipping bills fetch');
      return;
    }

    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', limit.toString());
      if (search) params.append('search', search);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const response = await axiosInstance.get(`${API_BASE_URL}/allBills?${params.toString()}`);
      
      if (response.data.status && response.data.data) {
        const fetchedBills = response.data.data.data.map(bill => ({
          id: bill.id,
          bill_no: bill.bill_no,
          created_at: bill.created_at,
          bill_items: bill.bill_items,
          total_amount: bill.total_amount,
          total_discount: bill.total_discount || 0
        }));

        setBills(fetchedBills);
        setPagination({
          page: response.data.data.page,
          limit: response.data.data.limit,
          total: response.data.data.total,
          totalPages: response.data.data.totalPages
        });
        setError('');
        return fetchedBills;
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch bills';
      setError(errorMessage);
      console.error('Error fetching bills:', err);
      
      // If it's an auth error, don't throw - let the auth context handle it
      if (err.response?.status !== 401) {
        throw err;
      }
    } finally {
      setLoading(false);
    }
  };

  const addBill = async (newBill) => {
    if (!isAuthenticated || !token) {
      throw new Error('Not authenticated');
    }

    try {
      setLoading(true);
      
      const billData = {
        items: newBill.items.map(item => ({
          variant_id: item.variantId,
          quantity: item.quantity,
          price: item.price,
          discount: 0
        })),
        total_discount: newBill.discount,
        total_amount: newBill.totalAmount,
        subtotal: newBill.subtotal
      };

      const response = await axiosInstance.post(`${API_BASE_URL}/generateBill`, billData);
      
      if (response.data.data?.bill) {
        const bill = {
          id: response.data.data.bill.id,
          bill_no: response.data.data.bill.bill_no,
          created_at: response.data.data.bill.created_at,
          bill_items: response.data.data.bill.bill_items || [],
          total_amount: response.data.data.bill.total_amount,
          total_discount: response.data.data.bill.total_discount || 0
        };

        setBills(prev => [bill, ...prev]);
        setError('');
        return bill;
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to generate bill';
      setError(errorMessage);
      console.error('Error adding bill:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteBill = async (billId) => {
    if (!isAuthenticated || !token) {
      throw new Error('Not authenticated');
    }

    try {
      setLoading(true);
      await axiosInstance.post(`${API_BASE_URL}/deleteBill/${billId}`);
      
      // Remove from local state
      setBills(prev => prev.filter(bill => bill.id !== billId));
      setError('');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to delete bill';
      setError(errorMessage);
      console.error('Error deleting bill:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const fetchTodayBills = async () => {
    if (!isAuthenticated || !token) {
      return [];
    }

    try {
      setLoading(true);
      const today = new Date().toISOString().split('T')[0];
      const response = await axiosInstance.get(`${API_BASE_URL}/todaysBills?startDate=${today}&endDate=${today}`);
      
      if (response.data.data?.data) {
        const fetchedBills = response.data.data.data.map(bill => ({
          id: bill.id,
          bill_no: bill.bill_no,
          created_at: bill.created_at,
          bill_items: bill.bill_items,
          total_amount: bill.total_amount,
          total_discount: bill.total_discount || 0
        }));

        return fetchedBills;
      }
      return [];
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch today\'s bills';
      setError(errorMessage);
      console.error('Error fetching today\'s bills:', err);
      
      if (err.response?.status !== 401) {
        throw err;
      }
      return [];
    } finally {
      setLoading(false);
    }
  };

  const updateBill = async (billId, updatedBill) => {
    if (!isAuthenticated || !token) {
      throw new Error('Not authenticated');
    }

    try {
      setLoading(true);
      const response = await axiosInstance.put(`${API_BASE_URL}/editBill`, {
        bill_id: billId,
        ...updatedBill
      });
      
      if (response.data.message) {
        // Refresh bills to get updated data
        await fetchBills(pagination.page, pagination.limit);
        setError('');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to update bill';
      setError(errorMessage);
      console.error('Error updating bill:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Initialize bills only when authenticated AND initialized AND has token
  useEffect(() => {
    if (isAuthenticated && isInitialized && token) {
      console.log('Fetching bills with token:', token ? 'yes' : 'no');
      fetchBills();
    }
  }, [isAuthenticated, isInitialized, token]);

  const value = {
    bills,
    loading,
    error,
    pagination,
    addBill,
    updateBill,
    deleteBill,
    fetchBills,
    fetchTodayBills
  };

  return (
    <BillContext.Provider value={value}>
      {children}
    </BillContext.Provider>
  );
};