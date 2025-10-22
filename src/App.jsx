// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import StockManagement from './pages/StockManagement';
import Billing from './pages/Billing';
import BillHistory from './pages/BillHistory';
// import EditBill from './pages/EditBill';
import Reports from './pages/Reports';
import { StockProvider } from './context/StockContext';
import { BillProvider } from './context/BillContext';

function App() {
  return (
    <StockProvider>
      <BillProvider>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/stock" element={<StockManagement />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/bills" element={<BillHistory />} />
              {/* <Route path="/edit-bill/:id" element={<EditBill />} /> */}
              <Route path="/reports" element={<Reports />} />
            </Routes>
          </Layout>
        </Router>
      </BillProvider>
    </StockProvider>
  );
}

export default App;