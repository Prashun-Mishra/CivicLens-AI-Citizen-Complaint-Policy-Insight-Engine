import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import ComplaintDetail from './pages/ComplaintDetail';

// Protected Route — requires login
const ProtectedRoute = ({ children }) => {
    const user = JSON.parse(localStorage.getItem('userInfo'));
    if (!user) {
        return <Navigate to="/login" replace />;
    }
    return children;
};

// Admin Route — requires admin role
const AdminRoute = ({ children }) => {
    const user = JSON.parse(localStorage.getItem('userInfo'));
    if (!user) {
        return <Navigate to="/login" replace />;
    }
    if (user.role !== 'Admin' && user.role !== 'SuperAdmin') {
        return <Navigate to="/dashboard" replace />;
    }
    return children;
};

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/admin/dashboard"
                    element={
                        <AdminRoute>
                            <AdminDashboard />
                        </AdminRoute>
                    }
                />
                <Route
                    path="/complaint/:id"
                    element={
                        <ProtectedRoute>
                            <ComplaintDetail />
                        </ProtectedRoute>
                    }
                />
                {/* Catch all - redirect to home */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}

export default App;
