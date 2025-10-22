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
  Settings,
  User
} from 'lucide-react';
import './Layout.css';

const Layout = ({ children }) => {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: Home, label: 'Dashboard' },
    { path: '/stock', icon: Package, label: 'Stock Management' },
    { path: '/billing', icon: Receipt, label: 'Billing' },
    { path: '/bills', icon: History, label: 'Bill History' },
    { path: '/reports', icon: BarChart3, label: 'Analytics' },
  ];

  // const secondaryItems = [
  //   { path: '/profile', icon: User, label: 'Profile' },
  //   { path: '/settings', icon: Settings, label: 'Settings' },
  // ];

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
            <h1 className="logo-title">FrostTech</h1>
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

          {/* <div className="nav-section">
            <div className="nav-label">ACCOUNT</div>
            {secondaryItems.map((item) => {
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
          </div> */}
        </nav>

        {/* User Profile Section */}
        <div className="user-section">
          <div className="user-avatar">
            <div className="avatar-glow">
              <User className="avatar-icon" />
            </div>
          </div>
          <div className="user-info">
            <p className="user-name">Admin User</p>
            <p className="user-role">Store Manager</p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="main-content">
        {/* Top Bar */}
        <div className="top-bar">
          <div className="breadcrumb">
            <span className="breadcrumb-item">FrostTech</span>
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