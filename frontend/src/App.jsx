import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Agencies from './pages/Agencies';
import AgencyForm from './pages/AgencyForm';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Funds from './pages/Funds';
import AuditLog from './pages/AuditLog';

function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-10 h-10 border-3 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" /></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/dashboard" replace />;
  return <Layout>{children}</Layout>;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/agencies" element={<ProtectedRoute><Agencies /></ProtectedRoute>} />
      <Route path="/agencies/add" element={<ProtectedRoute roles={['CENTRE','STATE']}><AgencyForm /></ProtectedRoute>} />
      <Route path="/agencies/edit/:id" element={<ProtectedRoute roles={['CENTRE','STATE']}><AgencyForm /></ProtectedRoute>} />
      <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
      <Route path="/projects/:id" element={<ProtectedRoute><ProjectDetail /></ProtectedRoute>} />
      <Route path="/funds" element={<ProtectedRoute><Funds /></ProtectedRoute>} />
      <Route path="/audit" element={<ProtectedRoute roles={['CENTRE','STATE']}><AuditLog /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} theme="dark"
          toastStyle={{ background: '#1e293b', border: '1px solid #334155', color: '#f1f5f9' }} />
      </AuthProvider>
    </BrowserRouter>
  );
}
