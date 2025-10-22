// src/context/BillContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from '../config/axios.js';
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
  const { isAuthenticated, isInitialized } = useAuth();

  const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/bill`;

  // Fetch bills from backend
  const fetchBills = async (page = 1, limit = 100, search = '', startDate = '', endDate = '') => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (page) params.append('page', page);
      if (limit) params.append('limit', limit);
      if (search) params.append('search', search);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const response = await axios.get(`${API_BASE_URL}/allBills?${params.toString()}`);
      
      // Transform API response to match your app structure
      const fetchedBills = response.data.data.data.map(bill => ({
        id: bill.id ,
        billNumber: bill.bill_no,
        date: bill.created_at || bill.date,
        items: bill.bill_items,
        // subtotal: bill.sub_total,
        // discount: bill.discount,
        totalAmount: bill.total_amount,
        apiBillId: bill.id || bill._id
      }));

      setBills(fetchedBills);
      setError('');
      return fetchedBills;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch bills';
      setError(errorMessage);
      console.error('Error fetching bills:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addBill = async (newBill) => {
    try {
      setLoading(true);
      
      // Prepare data for API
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

      // Send to backend
      const response = await axios.post(`${API_BASE_URL}/generateBill`, billData);
      
      // Create local bill with API response data
      const bill = {
        ...newBill,
        id: response.data.data.bill.id || response.data._id,
        billNumber: response.data.data.bill.bill_no,
        date: new Date().toISOString(),
        apiBillId: response.data.data.bill.id || response.data._id
      };

      setBills(prev => [bill, ...prev]);
      setError('');
      return bill;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to generate bill';
      setError(errorMessage);
      console.error('Error adding bill:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const fetchTodayBills = async () => {
  try {
    setLoading(true);
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    const response = await axios.get(`${API_BASE_URL}/todaysBills?startDate=${today}&endDate=${today}`);
    
    const fetchedBills = response.data.data.data.map(bill => ({
      id: bill.id ,
      billNumber: bill.bill_no,
      date: bill.created_at,
      items: bill.bill_items,
      // subtotal: bill.bill_items.sub_total,
      // discount: bill.bill_items.discount,
      totalAmount: bill.total_amount,
      apiBillId: bill.id || bill._id
    }));

    return fetchedBills;
  } catch (err) {
    const errorMessage = err.response?.data?.message || 'Failed to fetch today\'s bills';
    setError(errorMessage);
    console.error('Error fetching today\'s bills:', err);
    throw err;
  } finally {
    setLoading(false);
  }
};

  const updateBill = (id, updatedBill) => {
    setBills(prev => prev.map(bill => 
      bill.id === id ? { ...bill, ...updatedBill } : bill
    ));
  };

  const deleteBill = (id) => {
    setBills(prev => prev.filter(bill => bill.id !== id));
  };

  const getBill = (id) => {
    return bills.find(bill => bill.id === id);
  };

  // Initialize bills on component mount
  useEffect(() => {
    if(isAuthenticated && isInitialized) { 
      fetchBills();
    }
  }, [isAuthenticated, isInitialized]);

  const value = {
    bills,
    loading,
    error,
    addBill,
    updateBill,
    deleteBill,
    getBill,
    fetchBills,
    fetchTodayBills
  };

  return (
    <BillContext.Provider value={value}>
      {children}
    </BillContext.Provider>
  );
};