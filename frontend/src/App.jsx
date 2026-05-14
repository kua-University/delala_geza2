import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import BuyerBrowsePage from './pages/BuyerBrowsePage';
import SellerListingPage from './pages/SellerListingPage';
import RenterDashboardPage from './pages/RenterDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import PropertyDetailPage from './pages/PropertyDetailPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/browse" element={<BuyerBrowsePage />} />
          <Route path="/listing" element={<SellerListingPage />} />
          <Route path="/dashboard" element={<RenterDashboardPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/property/:id" element={<PropertyDetailPage />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;