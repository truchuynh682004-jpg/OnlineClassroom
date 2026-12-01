
import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user')

    try {
      return savedUser ? JSON.parse(savedUser) : null
    } catch {
      return null
    }
  })

  const [token, setToken] = useState(
    () => localStorage.getItem('token')
  )

  // Đăng nhập
  const login = (userData, accessToken) => {
    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('token', accessToken)

    setUser(userData)
    setToken(accessToken)
  }

  // Đăng xuất
  const logout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')

    setUser(null)
    setToken(null)
  }
  // Cập nhật thông tin người dùng
const updateUser = (userData) => {
  setUser((currentUser) => {
    const updatedUser = {
      ...currentUser,
      ...userData
    }

    localStorage.setItem('user', JSON.stringify(updatedUser))

    return updatedUser
  })
}

const value = {
  user,
  token,
  login,
  logout,
  updateUser,
  isAuthenticated: Boolean(user && token)
}

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// Hook sử dụng AuthContext
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth phải được sử dụng bên trong AuthProvider')
  }

  return context
}
