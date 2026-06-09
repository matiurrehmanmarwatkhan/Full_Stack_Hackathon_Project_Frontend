import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import './App.css'
import Signup from './components/pages/SignUp'
import Login from './components/pages/Login'
import ProtectedRoute from './components/ProtectedRoute'
import DoctorDashboard from './components/pages/DoctorDashboard'
import PatientDashboard from './components/pages/PatientDashboard'
import ReceptionistDashboard from './components/pages/ReceptionistDashboard'
import AdminDashboard from './components/pages/AdminDashboard'

// Root redirector to automatically map authenticated users to their roles
const RootRedirector = () => {
  const token = localStorage.getItem("token");
  const userString = localStorage.getItem("user");

  if (!token || !userString) {
    return <Navigate to="/login" replace />;
  }

  try {
    const user = JSON.parse(userString);
    if (user.role === "doctor") return <Navigate to="/doctor-dashboard" replace />;
    if (user.role === "patient") return <Navigate to="/patient-dashboard" replace />;
    if (user.role === "receptionist") return <Navigate to="/receptionist-dashboard" replace />;
    if (user.role === "admin") return <Navigate to="/admin-dashboard" replace />;
    return <Navigate to="/login" replace />;
  } catch (err) {
    return <Navigate to="/login" replace />;
  }
};

function App() {
  return (
    <>
      {/* Toast Notification Container */}
      <Toaster 
        position="top-right" 
        toastOptions={{
          duration: 4000,
          style: {
            background: '#ffffff',
            color: '#374151',
            borderRadius: '16px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            fontFamily: 'system-ui, sans-serif',
            fontSize: '14px',
            padding: '12px 24px',
            border: '1px solid #e5e7eb'
          },
          success: {
            iconTheme: {
              primary: '#4f46e5',
              secondary: '#ffffff',
            },
          },
        }} 
      />

      <Routes>
        {/* Public Routes */}
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />

        {/* Root Path Auto-Redirector */}
        <Route path="/" element={<RootRedirector />} />

        {/* Protected Role-Based Dashboards */}
        <Route 
          path="/doctor-dashboard" 
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/patient-dashboard" 
          element={
            <ProtectedRoute allowedRoles={["patient"]}>
              <PatientDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/receptionist-dashboard" 
          element={
            <ProtectedRoute allowedRoles={["receptionist"]}>
              <ReceptionistDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin-dashboard" 
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />

        {/* Fallback Catch-All Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
