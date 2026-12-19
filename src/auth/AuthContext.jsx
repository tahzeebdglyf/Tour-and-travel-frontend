import { createContext, useContext, useState } from 'react'

// Sirf UI demo ke liye. Backend aane par login/signup API se replace karna.
const ADMIN = { email: 'admin@safar.com', password: 'admin123', name: 'Admin', role: 'admin' }

const AuthContext = createContext(null)

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => read('tt_session', null))

  const startSession = ({ email, name, role }) => {
    const session = { email, name, role }
    localStorage.setItem('tt_session', JSON.stringify(session))
    setUser(session)
  }

  const login = ({ email, password }) => {
    const key = email.trim().toLowerCase()
    const found = [ADMIN, ...read('tt_users', [])].find((u) => u.email === key && u.password === password)
    if (!found) return 'Wrong email or password'
    startSession(found)
    return ''
  }

  const signup = ({ name, email, password }) => {
    const key = email.trim().toLowerCase()
    const users = read('tt_users', [])
    if (key === ADMIN.email || users.some((u) => u.email === key)) return 'This email is already registered'
    const newUser = { email: key, name: name.trim(), password, role: 'customer' }
    localStorage.setItem('tt_users', JSON.stringify([...users, newUser]))
    startSession(newUser)
    return ''
  }

  const logout = () => {
    localStorage.removeItem('tt_session')
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, signup, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)