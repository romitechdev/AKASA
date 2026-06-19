import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import Layout from './components/Layout'
import LoginPage from './pages/auth/LoginPage'
import Dashboard from './pages/dashboard/Dashboard'
import VpnRequestsPage from './pages/vpn/VpnRequestsPage'
import VpnNewRequest from './pages/vpn/VpnNewRequest'
import VpnDetailPage from './pages/vpn/VpnDetailPage'
import VmRequestPage from './pages/vm/VmRequestPage'
import VmNewRequest from './pages/vm/VmNewRequest'
import VmExtendRequest from './pages/vm/VmExtendRequest'
import VmDetailPage from './pages/vm/VmDetailPage'
import AdminVmControlPage from './pages/vm/AdminVmControlPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import PendingRequests from './pages/admin/PendingRequests'
import RequestDetailView from './pages/admin/RequestDetailView'
import UserManagement from './pages/admin/UserManagement'
import AuditLogs from './pages/admin/AuditLogs'

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, isAdmin } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

export default function App() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />}
      />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />

        {/* VPN Routes */}
        <Route path="/vpn" element={<VpnRequestsPage />} />
        <Route path="/vpn/new" element={<VpnNewRequest />} />
        <Route path="/vpn/:id" element={<VpnDetailPage />} />

        {/* VM Routes */}
        <Route path="/vm" element={<VmRequestPage />} />
        <Route path="/vm/new" element={<VmNewRequest />} />
        <Route path="/vm/extend/:id" element={<VmExtendRequest />} />
        <Route path="/vm/:id" element={<VmDetailPage />} />
        <Route
          path="/admin/vm/:id"
          element={
            <ProtectedRoute adminOnly>
              <AdminVmControlPage />
            </ProtectedRoute>
          }
        />

        {/* Audit Logs Route */}
        <Route
          path="/admin/audit-logs"
          element={
            <ProtectedRoute adminOnly>
              <AuditLogs />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/requests"
          element={
            <ProtectedRoute adminOnly>
              <PendingRequests />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/requests/:id"
          element={
            <ProtectedRoute adminOnly>
              <RequestDetailView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute adminOnly>
              <UserManagement />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Default redirect */}
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
    </Routes>
  )
}
