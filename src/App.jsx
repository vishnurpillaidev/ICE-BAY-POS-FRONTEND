// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { StockProvider } from './context/StockContext';
import { BillProvider } from './context/BillContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import StockManagement from './pages/StockManagement';
import Billing from './pages/Billing';
import BillHistory from './pages/BillHistory';
import Reports from './pages/Reports';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={
            <ProtectedRoute>
              <StockProvider>
                <BillProvider>
                  <Layout>
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/stock" element={<StockManagement />} />
                      <Route path="/billing" element={<Billing />} />
                      <Route path="/bills" element={<BillHistory />} />
                      <Route path="/reports" element={<Reports />} />
                    </Routes>
                  </Layout>
                </BillProvider>
              </StockProvider>
            </ProtectedRoute>
          } />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;