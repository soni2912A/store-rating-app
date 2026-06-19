import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ChangePassword from './pages/ChangePassword';
import Stores from './pages/Stores';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminStores from './pages/AdminStores';
import OwnerDashboard from './pages/OwnerDashboard';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-100 text-gray-900">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/change-password" element={
              <ProtectedRoute><ChangePassword /></ProtectedRoute>
            } />

            <Route path="/stores" element={
              <ProtectedRoute roles={['normal_user']}><Stores /></ProtectedRoute>
            } />

            <Route path="/admin/dashboard" element={
              <ProtectedRoute roles={['system_admin']}><AdminDashboard /></ProtectedRoute>
            } />
            <Route path="/admin/users" element={
              <ProtectedRoute roles={['system_admin']}><AdminUsers /></ProtectedRoute>
            } />
            <Route path="/admin/stores" element={
              <ProtectedRoute roles={['system_admin']}><AdminStores /></ProtectedRoute>
            } />

            <Route path="/owner/dashboard" element={
              <ProtectedRoute roles={['store_owner']}><OwnerDashboard /></ProtectedRoute>
            } />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
