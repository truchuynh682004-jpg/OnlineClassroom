
import { useAuth } from './context/AuthContext'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
  useNavigate
} from 'react-router-dom'

import './App.css'
import Courses from './pages/Courses'
import Users from './pages/Users'
import Login from './pages/Login'
import LessonManagement from './pages/LessonManagement'
import CourseLearning from './pages/CourseLearning'
import Assignments from './pages/Assignments'
import Categories from './pages/Categories'
import Profile from './pages/Profile'

function Dashboard({ user }) {
  return (
    <div className="dashboard-content">
      <h3>Tổng quan hệ thống</h3>

      <p className="text-muted">
        Chào mừng {user.fullName || user.name || user.email}
        đến với OnlineClassroom
      </p>

      <div className="row g-4 mt-2">
        <div className="col-md-4">
          <div className="card dashboard-card">
            <div className="card-body">
              <h6>Tổng khóa học</h6>
              <h2>0</h2>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card dashboard-card">
            <div className="card-body">
              <h6>Tổng giảng viên</h6>
              <h2>0</h2>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card dashboard-card">
            <div className="card-body">
              <h6>Tổng sinh viên</h6>
              <h2>0</h2>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


function Layout({ user, onLogout, onUpdateUser }) {
  const navigate = useNavigate()

  const handleLogout = () => {
    onLogout()
    navigate('/login')
  }

  const menuItems = [
    {
      path: '/',
      label: 'Dashboard',
      icon: '▦',
      roles: ['admin', 'teacher', 'student']
    },
    {
  path: '/profile',
  label: 'Hồ sơ cá nhân',
  icon: '♙',
  roles: ['admin', 'teacher', 'student']
},
    {
      path: '/courses',
      label: 'Khóa học',
      icon: '▣',
      roles: ['admin', 'teacher', 'student']
    },
{
  path: '/assignments',
  label: 'Bài tập',
  icon: '✓',
  roles: ['admin', 'teacher', 'student']
},
{
  path: '/categories',
  label: 'Danh mục',
  icon: '▤',
  roles: ['admin']
},
    {
      path: '/users',
      label: 'Người dùng',
      icon: '♙',
      roles: ['admin']
    }
  ]

  const roleNames = {
    admin: 'Quản trị viên',
    teacher: 'Giảng viên',
    student: 'Sinh viên'
  }

  const displayName =
    user.fullName || user.name || user.email

  const initials = displayName
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(-2)
    .toUpperCase()

  return (
    <div className="app-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">OC</div>
          <span>OnlineClassroom</span>
        </div>

        <div className="sidebar-label">
          MENU CHÍNH
        </div>

        <nav className="nav flex-column">

          {menuItems
            .filter(item => item.roles.includes(user.role))
            .map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                <span className="menu-icon">
                  {item.icon}
                </span>

                <span>{item.label}</span>
              </NavLink>
            ))}

        </nav>

        <div className="sidebar-footer">
          <span>ONLINE CLASSROOM</span>
          <small>Learning Management System</small>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* HEADER */}
        <header className="topbar">

          <div className="topbar-title">
            <h5>Hệ thống quản lý lớp học trực tuyến</h5>
            <small>Learning Management System</small>
          </div>

          <div className="topbar-user">

            <div className="user-avatar">
              {initials}
            </div>

            <div className="user-info">
              <strong>{displayName}</strong>
              <small>
                {roleNames[user.role] || user.role}
              </small>
            </div>

            <button
              className="btn btn-outline-danger btn-sm"
              onClick={handleLogout}
            >
              Đăng xuất
            </button>

          </div>

        </header>

        {/* PAGE CONTENT */}
        <Routes>

          <Route
            path="/"
            element={<Dashboard user={user} />}
          />
<Route
  path="/profile"
  element={
    <Profile onUpdateUser={onUpdateUser} />
  }
/>
          <Route
            path="/courses"
            element={<Courses />}
          />
          <Route
  path="/assignments"
  element={<Assignments />}
/>
          <Route
  path="/courses/:courseId/learn"
  element={
    user.role === 'student'
      ? <CourseLearning />
      : <Navigate to="/courses" replace />
  }
/>
          <Route
  path="/courses/:courseId/lessons"
  element={
    user.role === 'admin' || user.role === 'teacher'
      ? <LessonManagement />
      : <Navigate to="/courses" replace />
  }
/>

          <Route
  path="/users"
  element={
    user.role === 'admin'
      ? <Users />
      : <Navigate to="/" replace />
  }
/>
<Route
  path="/categories"
  element={
    user.role === 'admin'
      ? <Categories />
      : <Navigate to="/" replace />
  }
/>

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>

      </main>
    </div>
  )
}



function AppContent() {
  const {
  user,
  token,
  login,
  logout,
  updateUser,
  isAuthenticated
} = useAuth()

  const handleLogin = (userData, accessToken) => {
    login(userData, accessToken)
  }

  const handleLogout = () => {
    logout()
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated
            ? <Navigate to="/" replace />
            : <Login onLogin={handleLogin} />
        }
      />

      <Route
        path="/*"
        element={
          isAuthenticated && token
            ? <Layout
  user={user}
  onLogout={handleLogout}
  onUpdateUser={updateUser}
/>
            : <Navigate to="/login" replace />
        }
      />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App
