import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import ManagerDashboard from './pages/ManagerDashboard'
import { useAuth } from './context/AuthContext'

const App = () => {
  const { user } = useAuth()

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route
        path="/dashboard"
        element={
          user?.role === 'employee' ? <Dashboard /> :
          user?.role === 'manager' ? <ManagerDashboard /> :
          <Navigate to="/login" />
        }
      />
    </Routes>
  )
}

export default App
