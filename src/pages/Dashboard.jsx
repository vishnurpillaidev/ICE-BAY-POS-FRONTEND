// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStock } from '../context/StockContext';
import { useBills } from '../context/BillContext';
import { Plus, Receipt, BarChart3, History, Package } from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const { stock } = useStock();
  const { fetchTodayBills } = useBills();
  const [todayStats, setTodayStats] = useState({
    totalSales: 0,
    salesAmount: 0,
    loading: true
  });

  // Fetch today's bills directly from API
  useEffect(() => {
    const loadTodayStats = async () => {
      try {
        const todayBills = await fetchTodayBills();
        // console.log(todayBills)
        const todaysTotalSales = todayBills.length;
        const todaysSalesAmount = todayBills.reduce((total, bill) => total + parseFloat(bill.total_amount), 0);

        setTodayStats({
          totalSales: todaysTotalSales,
          salesAmount: todaysSalesAmount,
          loading: false
        });
      } catch (err) {
        console.error('Error loading today stats:', err);
        setTodayStats(prev => ({ ...prev, loading: false }));
      }
    };

    loadTodayStats();
  }, []);

  const totalItems = stock.length;
  const totalStockQuantity = stock.reduce((total, item) => 
    total + item.variants.reduce((sum, variant) => sum + variant.quantity, 0), 0
  );

  const summaryCards = [
    {
      title: 'Total Items in Stock',
      value: totalItems,
      icon: Package,
      color: 'blue'
    },
    {
      title: 'Total Stock Quantity',
      value: totalStockQuantity,
      icon: Package,
      color: 'green'
    },
    {
      title: "Today's Total Sales",
      value: todayStats.loading ? 'Loading...' : todayStats.totalSales,
      icon: Receipt,
      color: 'orange'
    },
    {
      title: 'Total Sales Amount (Today)',
      value: todayStats.loading ? 'Loading...' : `₹${todayStats.salesAmount.toFixed(2)}`,
      icon: BarChart3,
      color: 'purple'
    }
  ];

  const quickActions = [
    {
      title: 'Add Stock',
      description: 'Add new ice cream items and variants',
      icon: Plus,
      path: '/stock',
      color: 'green'
    },
    {
      title: 'Go to Billing',
      description: 'Create new bills and invoices',
      icon: Receipt,
      path: '/billing',
      color: 'blue'
    },
    {
      title: 'View Reports',
      description: 'Generate sales and stock reports',
      icon: BarChart3,
      path: '/reports',
      color: 'purple'
    },
    {
      title: 'View Bills History',
      description: 'Check previous bills and invoices',
      icon: History,
      path: '/bills',
      color: 'orange'
    }
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Ice Cream Billing Software</h1>
        <p className="dashboard-subtitle">Welcome to your dashboard</p>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        {summaryCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="summary-card">
              <div className="summary-card-content">
                <div className="summary-text">
                  <p className="summary-title">{card.title}</p>
                  <p className="summary-value">{card.value}</p>
                </div>
                <div className={`summary-icon summary-icon-${card.color}`}>
                  <Icon className="icon" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="actions-grid">
        {quickActions.map((action, index) => {
          const Icon = action.icon;
          return (
            <Link
              key={index}
              to={action.path}
              className={`action-card action-card-${action.color}`}
            >
              <div className="action-content">
                <div className="action-icon-wrapper">
                  <Icon className="action-icon" />
                </div>
                <div className="action-text">
                  <h3 className="action-title">{action.title}</h3>
                  <p className="action-description">{action.description}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default Dashboard;