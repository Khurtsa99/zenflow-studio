import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Spinner from './Spinner'

// Зөвхөн дасгалжуулагч эрхтэй хэрэглэгч (UI хамгаалалт; бодит хамгаалалт нь RLS)
export default function TrainerRoute() {
  const { session, isTrainer, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Spinner />
  if (!session) return <Navigate to="/login" replace state={{ from: location }} />
  if (!isTrainer) return <Navigate to="/" replace />
  return <Outlet />
}
