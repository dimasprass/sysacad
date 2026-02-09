import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Layout.css'

export function Layout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="layout">
      <header className="layout-header">
        <Link to="/" className="layout-brand">
          SIAKAD
        </Link>
        <nav className="layout-nav">
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/lessons">Lessons</NavLink>
          <NavLink to="/teachers">Teachers</NavLink>
          <NavLink to="/students">Students</NavLink>
          <NavLink to="/assignments">Assignments</NavLink>
        </nav>
        <div className="layout-user">
          <span>{user?.name} ({user?.role})</span>
          <button type="button" onClick={handleLogout} className="btn btn-ghost">
            Logout
          </button>
        </div>
      </header>
      <main className="layout-main">{children}</main>
    </div>
  )
}
