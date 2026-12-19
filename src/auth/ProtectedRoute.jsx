import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'

const homeFor = (role) => (role === 'admin' ? '/Admin' : '/customer/home')

export function HomeRedirect() {
  const { user } = useAuth()
  return <Navigate to={user ? homeFor(user.role) : '/login'} replace />
}

function ProtectedRoute({ role }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to={homeFor(user.role)} replace />
  return <Outlet />
}

export default ProtectedRoute