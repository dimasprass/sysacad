import { useAuth } from '../context/AuthContext'
import { Layout } from '../components/Layout'
import './Dashboard.css'

export function Dashboard() {
  const { user } = useAuth()

  return (
    <Layout>
      <div className="dashboard">
        <h1>Dashboard</h1>
        <div className="dashboard-welcome card">
          <h2>Welcome, {user?.name}</h2>
          <p>Role: <strong>{user?.role}</strong></p>
          {user?.teacher && (
            <p>NIP: {user.teacher.nip} · {user.teacher.full_name}</p>
          )}
          {user?.student && (
            <p>NIS: {user.student.nis} · Class: {user.student.class || '-'}</p>
          )}
        </div>
        <div className="dashboard-links card">
          <h2>Quick links</h2>
          <ul>
            <li><a href="/lessons">Lessons</a> – Manage subjects</li>
            <li><a href="/teachers">Teachers</a> – Manage teachers</li>
            <li><a href="/students">Students</a> – Manage students</li>
            <li><a href="/assignments">Assignments</a> – Online assignments</li>
          </ul>
        </div>
      </div>
    </Layout>
  )
}
