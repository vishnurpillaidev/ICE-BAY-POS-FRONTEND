// src/components/Layout/Layout.jsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  IceCream, 
  Home, 
  Package, 
  Receipt, 
  History, 
  BarChart3,
  ChevronRight,
  User,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './Layout.css';

const Layout = ({ children }) => {
  const location = useLocation();
  const { logout, user } = useAuth();

  const navItems = [
    { path: '/', icon: Home, label: 'Dashboard' },
    { path: '/stock', icon: Package, label: 'Stock Management' },
    { path: '/billing', icon: Receipt, label: 'Billing' },
    { path: '/bills', icon: History, label: 'Bill History' },
    { path: '/reports', icon: BarChart3, label: 'Analytics' },
  ];

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to logout?')) {
      await logout();
    }
  };

  return (
    <div className="layout-container">
      {/* Glass Sidebar */}
      <div className="sidebar">
        {/* Logo Section */}
        <div className="logo-section">
          <div className="logo-glow">
            <IceCream className="logo-icon" />
          </div>
          <div className="logo-text">
            <h1 className="logo-title">ICE_BAY</h1>
            <p className="logo-subtitle">Ice Cream POS</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="navigation">
          <div className="nav-section">
            <div className="nav-label">MAIN MENU</div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                >
                  <div className="nav-item-content">
                    <div className="nav-icon-wrapper">
                      <Icon className="nav-icon" />
                    </div>
                    <span className="nav-label-text">{item.label}</span>
                  </div>
                  {isActive && (
                    <div className="nav-indicator">
                      <div className="nav-indicator-glow" />
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* User Profile Section with Logout */}
        <div className="user-section">
          <div className="user-info-main">
            <div className="user-avatar">
              <div className="avatar-glow">
                <User className="avatar-icon" />
              </div>
            </div>
            <div className="user-info">
              <p className="user-name">{user?.username || 'Admin User'}</p>
              <p className="user-role">Store Manager</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="logout-btn-sidebar"
            title="Logout"
          >
            <LogOut className="logout-icon" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="main-content">
        {/* Top Bar */}
        <div className="top-bar">
          <div className="breadcrumb">
            <span className="breadcrumb-item">ICE_BAY</span>
            <ChevronRight className="breadcrumb-separator" />
            <span className="breadcrumb-item current">
              {navItems.find(item => item.path === location.pathname)?.label || 'Dashboard'}
            </span>
          </div>
          <div className="top-bar-actions">
            <div className="status-indicator">
              <div className="status-dot"></div>
              <span>🍦❄️🍨🍧🧊</span>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="page-content">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Layout;