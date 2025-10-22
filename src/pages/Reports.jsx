// src/pages/Reports.jsx
import React, { useState } from 'react';
import { useStock } from '../context/StockContext';
import { useBills } from '../context/BillContext';

const Reports = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [report, setReport] = useState(null);

  const { stock } = useStock();
  const { bills } = useBills();

  const generateReport = () => {
    if (!startDate || !endDate) {
      alert('Please select both dates');
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const periodBills = bills.filter(bill => {
      const billDate = new Date(bill.date);
      return billDate >= start && billDate <= end;
    });

    const totalStockAdded = 0; // You'll need to track stock additions
    const totalItemsSold = periodBills.reduce((total, bill) => 
      total + bill.items.reduce((sum, item) => sum + item.quantity, 0), 0
    );
    const totalSaleAmount = periodBills.reduce((total, bill) => total + bill.totalAmount, 0);

    setReport({
      totalStockAdded,
      totalItemsSold,
      totalSaleAmount,
      billCount: periodBills.length
    });
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Reports</h1>
        <p className="text-gray-600 mt-2">Generate sales and stock reports</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Generate Report</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              From Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              To Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>
          
          <div className="flex items-end">
            <button
              onClick={generateReport}
              className="w-full bg-pink-500 text-white py-2 px-4 rounded-md hover:bg-pink-600 transition-colors"
            >
              Generate Report
            </button>
          </div>
        </div>
      </div>

      {report && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
            <h3 className="text-lg font-semibold text-gray-800">Total Bills</h3>
            <p className="text-3xl font-bold text-pink-600 mt-2">{report.billCount}</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
            <h3 className="text-lg font-semibold text-gray-800">Total Items Sold</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">{report.totalItemsSold}</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
            <h3 className="text-lg font-semibold text-gray-800">Total Sale Amount</h3>
            <p className="text-3xl font-bold text-blue-600 mt-2">₹{report.totalSaleAmount.toFixed(2)}</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
            <h3 className="text-lg font-semibold text-gray-800">Total Stock Added</h3>
            <p className="text-3xl font-bold text-purple-600 mt-2">{report.totalStockAdded}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;