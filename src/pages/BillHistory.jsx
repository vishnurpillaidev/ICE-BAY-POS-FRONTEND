// src/pages/BillHistory.jsx
import React, { useState, useEffect } from 'react';
import { Search, Calendar, FileText, ChevronLeft, ChevronRight, Edit, Trash2, Download, X, Tag, Plus, Minus } from 'lucide-react';
import axios from '../config/axios';
import { useStock } from '../context/StockContext';
import './BillHistory.css';

const BillHistory = () => {
  const { stock, refreshStock } = useStock();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Pagination state
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });

  // Filter state
  const [filters, setFilters] = useState({
    search: '',
    startDate: '',
    endDate: ''
  });

  // Selected bill for view/edit
  const [selectedBill, setSelectedBill] = useState(null);
  const [showBillDetails, setShowBillDetails] = useState(false);
  const [showEditBill, setShowEditBill] = useState(false);
  const [editingBill, setEditingBill] = useState(null);
  const [editLoading, setEditLoading] = useState(false);

  const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/bill`;

  // Fetch bills from API
  const fetchBills = async (page = pagination.page, limit = pagination.limit) => {
    try {
      setLoading(true);
      setError('');

      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString()
      });

      if (filters.search) params.append('search', filters.search);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await axios.get(`${API_BASE_URL}/allBills?${params.toString()}`);
      await refreshStock();
      if (response.data.status && response.data.data) {
        setBills(response.data.data.data);
        setPagination({
          page: response.data.data.page,
          limit: response.data.data.limit,
          total: response.data.data.total,
          totalPages: response.data.data.totalPages
        });
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch bills';
      setError(errorMessage);
      console.error('Error fetching bills:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Apply filters
  const applyFilters = () => {
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchBills(1);
  };

  // Clear filters
  const clearFilters = () => {
    setFilters({
      search: '',
      startDate: '',
      endDate: ''
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  // Pagination handlers
  const goToPage = (page) => {
    if (page >= 1 && page <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, page }));
      fetchBills(page);
    }
  };

  // Delete bill
  const handleDeleteBill = async (billId) => {
    if (!confirm('Are you sure you want to delete this bill? This action cannot be undone.')) {
      return;
    }

    try {
      setLoading(true);
      await axios.post(`${API_BASE_URL}/deleteBill/${billId}`);
      
      // Refresh the bills list
      await fetchBills(pagination.page);
      alert('Bill deleted successfully!');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to delete bill';
      setError(errorMessage);
      alert(`Error: ${errorMessage}`);
      console.error('Error deleting bill:', err);
    } finally {
      setLoading(false);
    }
  };

  // View bill details
  const handleViewBill = (bill) => {
    setSelectedBill(bill);
    setShowBillDetails(true);
  };

  // Edit bill
  const handleEditBill = (bill) => {
    setEditingBill({
      ...bill,
      items: bill.bill_items.map(item => ({
        variant_id: item.item_variants.id,
        variant_name: item.item_variants.variant_name,
        item_name: item.item_variants.items.name,
        price: parseFloat(item.price),
        quantity: item.quantity,
        sub_total: parseFloat(item.sub_total)
      })),
      total_discount: parseFloat(bill.total_discount || 0)
    });
    setShowEditBill(true);
  };

  // Update item quantity in edit mode
  const updateItemQuantity = (variantId, newQuantity) => {
    if (newQuantity < 0) return;
    
    setEditingBill(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.variant_id === variantId
          ? { 
              ...item, 
              quantity: newQuantity,
              sub_total: item.price * newQuantity
            }
          : item
      )
    }));
  };

  // Remove item from bill in edit mode
  const removeItemFromEdit = (variantId) => {
    setEditingBill(prev => ({
      ...prev,
      items: prev.items.filter(item => item.variant_id !== variantId)
    }));
  };

  // Update discount in edit mode
  const updateDiscount = (discount) => {
    setEditingBill(prev => ({
      ...prev,
      total_discount: Math.max(0, parseFloat(discount) || 0)
    }));
  };

  // Calculate totals for edit mode
  const calculateEditTotals = () => {
    if (!editingBill) return { subtotal: 0, total: 0 };
    
    const subtotal = editingBill.items.reduce((sum, item) => sum + item.sub_total, 0);
    const total = Math.max(0, subtotal - editingBill.total_discount);
    
    return { subtotal, total };
  };

  // Save edited bill
  const handleSaveEdit = async () => {
    if (!editingBill) return;

    // Validate that at least one item has quantity > 0
    const hasValidItems = editingBill.items.some(item => item.quantity > 0);
    if (!hasValidItems) {
      alert('Bill must have at least one item with quantity greater than 0');
      return;
    }

    try {
      setEditLoading(true);

      // Prepare data for API
      const editData = {
        bill_id: editingBill.id,
        total_discount: editingBill.total_discount,
        items: editingBill.items.map(item => ({
          variant_id: item.variant_id,
          quantity: item.quantity
        }))
      };

      // Call edit API
      const response = await axios.put(`${API_BASE_URL}/editBill`, editData);
      
      if (response.data.message) {
        alert('Bill updated successfully!');
        setShowEditBill(false);
        setEditingBill(null);
        
        // Refresh the bills list to get updated data
        await fetchBills(pagination.page);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to update bill';
      setError(errorMessage);
      alert(`Error: ${errorMessage}`);
      console.error('Error updating bill:', err);
    } finally {
      setEditLoading(false);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format currency
  const formatCurrency = (amount) => {
    return `₹${parseFloat(amount).toFixed(2)}`;
  };

  // Calculate total items in bill
  const calculateTotalItems = (billItems) => {
    return billItems.reduce((total, item) => total + parseInt(item.quantity), 0);
  };

  // Calculate subtotal (total_amount + total_discount)
  const calculateSubtotal = (bill) => {
    return parseFloat(bill.total_amount) + parseFloat(bill.total_discount || 0);
  };

  // Check if bill has discount
  const hasDiscount = (bill) => {
    return parseFloat(bill.total_discount || 0) > 0;
  };

  // Initial fetch
  useEffect(() => {
    fetchBills();
  }, []);

  // Generate page numbers for pagination
  const generatePageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(1, pagination.page - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(pagination.totalPages, startPage + maxPagesToShow - 1);

    if (endPage - startPage + 1 < maxPagesToShow) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  };

  const { subtotal: editSubtotal, total: editTotal } = calculateEditTotals();

  const downloadBillAsText = (bill) => {
    const billText = generateBillText(bill);
    const blob = new Blob([billText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Bill-${bill.bill_no}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const generateBillText = (bill) => {
    const subtotal = calculateSubtotal(bill);
    const discount = parseFloat(bill.total_discount || 0);
    const total = parseFloat(bill.total_amount);
    
    return `
     ICE BAY
===================
Ice Cream Parlor & Cafe

BILL INVOICE
===========

Bill Number: ${bill.bill_no}
Date: ${formatDate(bill.created_at)}

ITEMS:
------

${bill.bill_items.map(item => 
  `${item.item_variants.items.name} - ${item.item_variants.variant_name}
  Qty: ${item.quantity} x ₹${parseFloat(item.price).toFixed(2)} = ₹${parseFloat(item.sub_total).toFixed(2)}`
).join('\n\n')}

SUMMARY:
--------
Subtotal: ₹${subtotal.toFixed(2)}
${discount > 0 ? `Discount: -₹${discount.toFixed(2)}\n` : ''}
Total Amount: ₹${total.toFixed(2)}

Thank you for your Purchase!
This is a computer generated invoice.
  `.trim();
  };

  return (
    <div className="bill-history">
      <div className="bill-history-header">
        <h1 className="bill-history-title">Bill History</h1>
        <p className="bill-history-subtitle">⚠️Editing/Deleting Bill affects STOCKS & SALES data</p>
      </div>

      {/* Filters Section */}
      <div className="filters-section">
        <div className="filters-grid">
          <div className="filter-group">
            <label className="filter-label">Search Bills</label>
            <div className="search-input-container">
              <Search className="search-icon" />
              <input
                type="text"
                placeholder="Search by bill number..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="search-input"
              />
            </div>
          </div>

          <div className="filter-group">
            <label className="filter-label">Start Date</label>
            <div className="date-input-container">
              <Calendar className="date-icon" />
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                className="date-input"
              />
            </div>
          </div>

          <div className="filter-group">
            <label className="filter-label">End Date</label>
            <div className="date-input-container">
              <Calendar className="date-icon" />
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                className="date-input"
              />
            </div>
          </div>

          <div className="filter-actions">
            <button onClick={applyFilters} className="apply-filters-btn">
              Apply Filters
            </button>
            <button onClick={clearFilters} className="clear-filters-btn">
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="loading-message">
          Loading bills...
        </div>
      )}

      {/* Bills List */}
      <div className="bills-container">
        {!loading && bills.length === 0 ? (
          <div className="empty-state">
            <FileText className="empty-icon" />
            <h3>No Bills Found</h3>
            <p>No bills match your current filters.</p>
          </div>
        ) : (
          <>
            <div className="bills-list">
              {bills.map((bill) => (
                <div key={bill.id} className="bill-card">
                  <div className="bill-header">
                    <div className="bill-info">
                      <h3 className="bill-number">{bill.bill_no}</h3>
                      <p className="bill-date">{formatDate(bill.created_at)}</p>
                    </div>
                    <div className="bill-amount-section">
                      {hasDiscount(bill) && (
                        <div className="discount-badge">
                          <Tag className="discount-icon" />
                          Discount: {formatCurrency(bill.total_discount)}
                        </div>
                      )}
                      <div className="bill-amount">
                        {formatCurrency(bill.total_amount)}
                      </div>
                    </div>
                  </div>

                  <div className="bill-details">
                    <div className="bill-items-count">
                      {bill.bill_items.length} item(s) • {calculateTotalItems(bill.bill_items)} total quantity
                      {hasDiscount(bill) && (
                        <span className="original-amount">
                          Original: {formatCurrency(calculateSubtotal(bill))}
                        </span>
                      )}
                    </div>
                    
                    <div className="bill-actions">
                      <button
                        onClick={() => handleViewBill(bill)}
                        className="action-btn view-btn"
                        title="View Bill Details"
                      >
                        <FileText className="btn-icon" />
                      </button>
                      <button
                        onClick={() => handleEditBill(bill)}
                        className="action-btn edit-btn"
                        title="Edit Bill"
                      >
                        <Edit className="btn-icon" />
                      </button>
                      <button
                        onClick={() => handleDeleteBill(bill.id)}
                        className="action-btn delete-btn"
                        title="Delete Bill"
                        disabled={loading}
                      >
                        <Trash2 className="btn-icon" />
                      </button>
                      <button
                        onClick={() => downloadBillAsText(bill)}
                        className="action-btn download-btn"
                        title="Download Bill"
                      >
                        <Download className="btn-icon" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="pagination">
                <button
                  onClick={() => goToPage(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="pagination-btn"
                >
                  <ChevronLeft className="btn-icon" />
                </button>

                {generatePageNumbers().map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => goToPage(pageNum)}
                    className={`pagination-btn ${pageNum === pagination.page ? 'active' : ''}`}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  onClick={() => goToPage(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  className="pagination-btn"
                >
                  <ChevronRight className="btn-icon" />
                </button>
              </div>
            )}

            {/* Pagination Info */}
            <div className="pagination-info">
              Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
              {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
              {pagination.total} bills
            </div>
          </>
        )}
      </div>

      {/* Bill Details Modal */}
      {showBillDetails && selectedBill && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Bill Details - {selectedBill.bill_no}</h2>
              <button
                onClick={() => setShowBillDetails(false)}
                className="close-btn"
              >
                <X className="btn-icon" />
              </button>
            </div>

            <div className="modal-body">
              <div className="bill-summary">
                <div className="summary-row">
                  <span>Bill Number:</span>
                  <span>{selectedBill.bill_no}</span>
                </div>
                <div className="summary-row">
                  <span>Date & Time:</span>
                  <span>{formatDate(selectedBill.created_at)}</span>
                </div>
                
                {hasDiscount(selectedBill) && (
                  <>
                    <div className="summary-row">
                      <span>Subtotal:</span>
                      <span>{formatCurrency(calculateSubtotal(selectedBill))}</span>
                    </div>
                    <div className="summary-row discount-row">
                      <span>Discount:</span>
                      <span className="discount-amount">
                        -{formatCurrency(selectedBill.total_discount)}
                      </span>
                    </div>
                  </>
                )}
                
                <div className="summary-row total-row">
                  <span>Total Amount:</span>
                  <span className="total-amount">
                    {formatCurrency(selectedBill.total_amount)}
                  </span>
                </div>
              </div>

              <div className="bill-items-section">
                <h3>Items ({selectedBill.bill_items.length})</h3>
                <div className="bill-items-list">
                  {selectedBill.bill_items.map((item, index) => (
                    <div key={item.id} className="bill-item">
                      <div className="item-info">
                        <h4 className="item-name">
                          {item.item_variants.items.name} - {item.item_variants.variant_name}
                        </h4>
                        <p className="item-price">
                          {formatCurrency(item.price)} × {item.quantity} units
                        </p>
                      </div>
                      <div className="item-total">
                        {formatCurrency(item.sub_total)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                onClick={() => setShowBillDetails(false)}
                className="close-modal-btn"
              >
                Close
              </button>
              <button 
                  onClick={() => downloadBillAsText(selectedBill)} 
                  className="download-bill-btn"
                >
                  <Download className="btn-icon" />
                  Download Bill
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Bill Modal */}
      {showEditBill && editingBill && (
        <div className="modal-overlay">
          <div className="modal-content edit-bill-modal">
            <div className="modal-header">
              <h2>Edit Bill - {editingBill.bill_no}</h2>
              <button
                onClick={() => setShowEditBill(false)}
                className="close-btn"
              >
                <X className="btn-icon" />
              </button>
            </div>

            <div className="modal-body">
              <div className="edit-bill-info">
                <div className="info-row">
                  <span>Bill Number:</span>
                  <span>{editingBill.bill_no}</span>
                </div>
                <div className="info-row">
                  <span>Original Date:</span>
                  <span>{formatDate(editingBill.created_at)}</span>
                </div>
              </div>

              <div className="edit-items-section">
                <h3>Edit Items</h3>
                <div className="edit-items-list">
                  {editingBill.items.map((item, index) => (
                    <div key={item.variant_id} className="edit-item">
                      <div className="edit-item-info">
                        <h4 className="item-name">
                          {item.item_name} - {item.variant_name}
                        </h4>
                        <p className="item-price">
                          {formatCurrency(item.price)} per unit
                        </p>
                      </div>
                      
                      <div className="edit-item-controls">
                        <div className="quantity-controls">
                          <button
                            onClick={() => updateItemQuantity(item.variant_id, item.quantity - 1)}
                            className="quantity-btn"
                            disabled={editLoading}
                          >
                            <Minus className="icon-sm" />
                          </button>
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updateItemQuantity(item.variant_id, parseInt(e.target.value) || 0)}
                            className="quantity-input"
                            min="0"
                            disabled={editLoading}
                          />
                          <button
                            onClick={() => updateItemQuantity(item.variant_id, item.quantity + 1)}
                            className="quantity-btn"
                            disabled={editLoading}
                          >
                            <Plus className="icon-sm" />
                          </button>
                        </div>
                        
                        <div className="edit-item-total">
                          {formatCurrency(item.sub_total)}
                        </div>
                        
                        <button
                          onClick={() => removeItemFromEdit(item.variant_id)}
                          className="remove-item-btn"
                          disabled={editLoading}
                        >
                          <Trash2 className="icon-sm" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="edit-discount-section">
                <label className="discount-label">
                  Total Discount (₹)
                </label>
                <input
                  type="number"
                  value={editingBill.total_discount}
                  onChange={(e) => updateDiscount(e.target.value)}
                  className="discount-input"
                  min="0"
                  step="0.01"
                  disabled={editLoading}
                />
              </div>

              <div className="edit-summary">
                <div className="summary-row">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(editSubtotal)}</span>
                </div>
                {editingBill.total_discount > 0 && (
                  <div className="summary-row discount-row">
                    <span>Discount:</span>
                    <span>-{formatCurrency(editingBill.total_discount)}</span>
                  </div>
                )}
                <div className="summary-row total-row">
                  <span>Total Amount:</span>
                  <span>{formatCurrency(editTotal)}</span>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                onClick={() => setShowEditBill(false)}
                className="close-modal-btn"
                disabled={editLoading}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="save-edit-btn"
                disabled={editLoading || editingBill.items.length === 0}
              >
                {editLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillHistory;