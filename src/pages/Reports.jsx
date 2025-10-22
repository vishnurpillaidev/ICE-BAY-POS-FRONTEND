// src/pages/Reports.jsx
import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Package, 
  TrendingUp, 
  Download, 
  Calendar,
  Filter,
  IndianRupee,
  Box,
  ShoppingCart,
  Activity
} from 'lucide-react';
import axios from '../config/axios';
import './Reports.css';

const CHANGE_TYPE = {
  ADD: "ADD",
  DELETE: "DELETE",
  EDIT: "EDIT",
  SALE: "SALE",
  BILL_EDIT: "BILL_EDIT",
  BILL_DELETE: "BILL_DELETE"
};

const CHANGE_TYPE_LABELS = {
  ADD: "Stock Added",
  DELETE: "Stock Deleted",
  EDIT: "Stock Edited",
  SALE: "Sold",
  BILL_EDIT: "Bill Edited",
  BILL_DELETE: "Bill Deleted"
};

const CHANGE_TYPE_COLORS = {
  ADD: "#10b981",
  DELETE: "#ef4444",
  EDIT: "#f59e0b",
  SALE: "#3b82f6",
  BILL_EDIT: "#8b5cf6",
  BILL_DELETE: "#dc2626"
};

const Reports = () => {
  const [activeReport, setActiveReport] = useState('sales');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Common filter state
  const [filters, setFilters] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    changeType: '',
    page: 1,
    limit: 10
  });

  // Report data state
  const [salesData, setSalesData] = useState({ data: [], summary: {} });
  const [stockHistoryData, setStockHistoryData] = useState({ data: [], pagination: {} });
  const [stockPurchaseData, setStockPurchaseData] = useState({ data: [], pagination: {} });

  const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/report`;

  // Fetch reports based on active report type
  const fetchReport = async () => {
    try {
      setLoading(true);
      setError('');

      let url = '';
      let params = {};

      switch (activeReport) {
        case 'sales':
          url = `${API_BASE_URL}/salesReport/${filters.startDate}/${filters.endDate}`;
          break;
        case 'stockHistory':
          url = `${API_BASE_URL}/stockHistory/${filters.page}/${filters.limit}/${filters.startDate}/${filters.endDate}`;
          if (filters.changeType) {
            url += `?changeType=${filters.changeType}`;
          }
          break;
        case 'stockPurchase':
          url = `${API_BASE_URL}/stockPurchaseReport/${filters.page}/${filters.limit}/${filters.startDate}/${filters.endDate}`;
          break;
        default:
          return;
      }

      const response = await axios.get(url);
      
      if (response.data.data.success) {
        switch (activeReport) {
          case 'sales':
            setSalesData({
              data: response.data.data.data,
              summary: response.data.data.summary
            });
            break;
          case 'stockHistory':
            setStockHistoryData({
              data: response.data.data.data,
              pagination: response.data.data
            });
            break;
          case 'stockPurchase':
            setStockPurchaseData({
              data: response.data.data.data,
              pagination: response.data.data
            });
            break;
        }
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch report data';
      setError(errorMessage);
      console.error('Error fetching report:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      ...(key === 'startDate' || key === 'endDate' || key === 'changeType' ? { page: 1 } : {})
    }));
  };

  const handleReportChange = (reportType) => {
    setActiveReport(reportType);
    setFilters(prev => ({ ...prev, page: 1 }));
  };

  const exportToCSV = () => {
    // Basic CSV export functionality
    let csvContent = "data:text/csv;charset=utf-8,";
    
    switch (activeReport) {
      case 'sales':
        csvContent += "Item Name,Variant Name,Quantity Sold,Sales Amount,Discount,Net Sales\n";
        salesData.data.forEach(item => {
          csvContent += `"${item.item_name}","${item.variant_name}",${item.total_quantity_sold},${item.total_sales_amount},${item.total_discount},${item.total_net_sales}\n`;
        });
        break;
      case 'stockHistory':
        csvContent += "Item Name,Variant Name,Change Type,Quantity Changed,Previous Qty,New Qty,Date,Remark\n";
        stockHistoryData.data.forEach(item => {
          csvContent += `"${item.item_variants.items.name}","${item.item_variants.variant_name}","${CHANGE_TYPE_LABELS[item.change_type]}",${item.quantity_changed},${item.previous_quantity},${item.new_quantity},"${new Date(item.created_at).toLocaleDateString()}","${item.remark}"\n`;
        });
        break;
      case 'stockPurchase':
        csvContent += "Item Name,Variant Name,Stock Purchased,Date,Remark\n";
        stockPurchaseData.data.forEach(item => {
          csvContent += `"${item.item_variants.items.name}","${item.item_variants.variant_name}",${item.stock_purchased},"${new Date(item.created_at).toLocaleDateString()}","${item.remark}"\n`;
        });
        break;
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${activeReport}_report_${filters.startDate}_to_${filters.endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Pagination handlers
  const goToPage = (page) => {
    handleFilterChange('page', page);
  };

  useEffect(() => {
    fetchReport();
  }, [activeReport, filters]);

  const renderSalesReport = () => (
    <div className="report-content">
      {salesData.summary && (
        <div className="summary-cards">
          <div className="summary-card">
            <div className="summary-icon total-sales">
              <TrendingUp className="icon" />
            </div>
            <div className="summary-info">
              <h3>Total Sales</h3>
              <p className="summary-value">₹{salesData.summary.total_sales_amount?.toFixed(2) || '0.00'}</p>
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-icon net-sales">
              <IndianRupee className="icon" />
            </div>
            <div className="summary-info">
              <h3>Net Sales</h3>
              <p className="summary-value">₹{salesData.summary.total_net_sales?.toFixed(2) || '0.00'}</p>
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-icon discount">
              <Activity className="icon" />
            </div>
            <div className="summary-info">
              <h3>Total Discount</h3>
              <p className="summary-value">₹{salesData.summary.total_discounts?.toFixed(2) || '0.00'}</p>
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-icon items-sold">
              <ShoppingCart className="icon" />
            </div>
            <div className="summary-info">
              <h3>Items Sold</h3>
              <p className="summary-value">{salesData.summary.total_items_sold || 0}</p>
            </div>
          </div>
        </div>
      )}

      <div className="report-table-container">
        <table className="report-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Variant</th>
              <th>Quantity Sold</th>
              <th>Sales Amount</th>
              <th>Discount</th>
              <th>Net Sales</th>
            </tr>
          </thead>
          <tbody>
            {salesData.data.map((item, index) => (
              <tr key={index}>
                <td>
                  <div className="item-info">
                    <span className="item-name">{item.item_name}</span>
                  </div>
                </td>
                <td>{item.variant_name}</td>
                <td className="quantity-cell">{item.total_quantity_sold}</td>
                <td className="amount-cell">₹{item.total_sales_amount?.toFixed(2)}</td>
                <td className="discount-cell">₹{item.total_discount?.toFixed(2)}</td>
                <td className="net-sales-cell">₹{item.total_net_sales?.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {salesData.data.length === 0 && !loading && (
          <div className="empty-state">
            <BarChart3 className="empty-icon" />
            <h3>No Sales Data</h3>
            <p>No sales records found for the selected date range</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderStockHistoryReport = () => (
    <div className="report-content">
      <div className="report-table-container">
        <table className="report-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Variant</th>
              <th>Change Type</th>
              <th>Quantity Change</th>
              <th>Previous Qty</th>
              <th>New Qty</th>
              <th>Date & Time</th>
              <th>Remark</th>
            </tr>
          </thead>
          <tbody>
            {stockHistoryData.data.map((item, index) => (
              <tr key={index}>
                <td>
                  <div className="item-info">
                    <span className="item-name">{item.item_variants.items.name}</span>
                  </div>
                </td>
                <td>{item.item_variants.variant_name}</td>
                <td>
                  <span 
                    className="change-type-badge"
                    style={{ backgroundColor: CHANGE_TYPE_COLORS[item.change_type] }}
                  >
                    {CHANGE_TYPE_LABELS[item.change_type]}
                  </span>
                </td>
                <td className={`quantity-change ${item.quantity_changed < 0 ? 'negative' : 'positive'}`}>
                  {item.quantity_changed > 0 ? '+' : ''}{item.quantity_changed}
                </td>
                <td className="quantity-cell">{item.previous_quantity}</td>
                <td className="quantity-cell">{item.new_quantity}</td>
                <td className="date-cell">
                  {new Date(item.created_at).toLocaleString()}
                </td>
                <td className="remark-cell">{item.remark}</td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {stockHistoryData.data.length === 0 && !loading && (
          <div className="empty-state">
            <Activity className="empty-icon" />
            <h3>No Stock History</h3>
            <p>No stock changes found for the selected criteria</p>
          </div>
        )}
      </div>

      {stockHistoryData.pagination && stockHistoryData.pagination.total_pages > 1 && (
        <div className="pagination">
          <button
            onClick={() => goToPage(filters.page - 1)}
            disabled={filters.page === 1}
            className="pagination-btn"
          >
            Previous
          </button>
          <span className="pagination-info">
            Page {filters.page} of {stockHistoryData.pagination.total_pages}
          </span>
          <button
            onClick={() => goToPage(filters.page + 1)}
            disabled={filters.page === stockHistoryData.pagination.total_pages}
            className="pagination-btn"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );

  const renderStockPurchaseReport = () => (
    <div className="report-content">
      {stockPurchaseData.pagination && (
        <div className="summary-cards">
          <div className="summary-card">
            <div className="summary-icon total-purchased">
              <Box className="icon" />
            </div>
            <div className="summary-info">
              <h3>Total Stock Purchased</h3>
              <p className="summary-value">{stockPurchaseData.pagination.total_stock_purchased || 0} units</p>
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-icon total-records">
              <Package className="icon" />
            </div>
            <div className="summary-info">
              <h3>Total Records</h3>
              <p className="summary-value">{stockPurchaseData.pagination.total_records || 0}</p>
            </div>
          </div>
        </div>
      )}

      <div className="report-table-container">
        <table className="report-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Variant</th>
              <th>Stock Purchased</th>
              <th>Date & Time</th>
              <th>Remark</th>
            </tr>
          </thead>
          <tbody>
            {stockPurchaseData.data.map((item, index) => (
              <tr key={index}>
                <td>
                  <div className="item-info">
                    <span className="item-name">{item.item_variants.items.name}</span>
                  </div>
                </td>
                <td>{item.item_variants.variant_name}</td>
                <td className="quantity-cell positive">{item.stock_purchased} units</td>
                <td className="date-cell">
                  {new Date(item.created_at).toLocaleString()}
                </td>
                <td className="remark-cell">{item.remark}</td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {stockPurchaseData.data.length === 0 && !loading && (
          <div className="empty-state">
            <Package className="empty-icon" />
            <h3>No Purchase Records</h3>
            <p>No stock purchase records found for the selected date range</p>
          </div>
        )}
      </div>

      {stockPurchaseData.pagination && stockPurchaseData.pagination.total_pages > 1 && (
        <div className="pagination">
          <button
            onClick={() => goToPage(filters.page - 1)}
            disabled={filters.page === 1}
            className="pagination-btn"
          >
            Previous
          </button>
          <span className="pagination-info">
            Page {filters.page} of {stockPurchaseData.pagination.total_pages}
          </span>
          <button
            onClick={() => goToPage(filters.page + 1)}
            disabled={filters.page === stockPurchaseData.pagination.total_pages}
            className="pagination-btn"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="reports-container">
      <div className="reports-header">
        <div className="header-content">
          <div className="header-icon">
            <BarChart3 className="icon" />
          </div>
          <div className="header-text">
            <h1 className="reports-title">Analytics & Reports</h1>
            <p className="reports-subtitle">Comprehensive business insights and analytics</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="reports-content">
        {/* Report Type Selector */}
        <div className="report-type-selector">
          <button
            onClick={() => handleReportChange('sales')}
            className={`report-type-btn ${activeReport === 'sales' ? 'active' : ''}`}
          >
            <TrendingUp className="btn-icon" />
            Sales Report
          </button>
          <button
            onClick={() => handleReportChange('stockHistory')}
            className={`report-type-btn ${activeReport === 'stockHistory' ? 'active' : ''}`}
          >
            <Activity className="btn-icon" />
            Stock History
          </button>
          <button
            onClick={() => handleReportChange('stockPurchase')}
            className={`report-type-btn ${activeReport === 'stockPurchase' ? 'active' : ''}`}
          >
            <Package className="btn-icon" />
            Stock Purchase
          </button>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <div className="filter-group">
            <label className="filter-label">
              <Calendar className="filter-icon" />
              Start Date
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              className="filter-input"
            />
          </div>

          <div className="filter-group">
            <label className="filter-label">
              <Calendar className="filter-icon" />
              End Date
            </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              className="filter-input"
            />
          </div>

          {activeReport === 'stockHistory' && (
            <div className="filter-group">
              <label className="filter-label">
                <Filter className="filter-icon" />
                Change Type
              </label>
              <select
                value={filters.changeType}
                onChange={(e) => handleFilterChange('changeType', e.target.value)}
                className="filter-select"
              >
                <option value="">All Changes</option>
                {Object.entries(CHANGE_TYPE_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
          )}

          <div className="filter-actions">
            <button onClick={fetchReport} className="apply-filters-btn" disabled={loading}>
              {loading ? 'Loading...' : 'Apply Filters'}
            </button>
            <button onClick={exportToCSV} className="export-btn">
              <Download className="btn-icon" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Report Content */}
        <div className="report-section">
          {loading ? (
            <div className="loading-message">
              <div className="loading-spinner"></div>
              Loading report data...
            </div>
          ) : (
            <>
              {activeReport === 'sales' && renderSalesReport()}
              {activeReport === 'stockHistory' && renderStockHistoryReport()}
              {activeReport === 'stockPurchase' && renderStockPurchaseReport()}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;