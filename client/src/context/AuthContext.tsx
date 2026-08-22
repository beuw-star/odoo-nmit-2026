import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react'
import axios from 'axios'

// ─── Types ────────────────────────────────────────────────────────────────────
export type UserRole = 'Admin' | 'Employee'

export interface AuthUser {
  id: string
  employeeId: string
  email: string
  role: UserRole
  isEmailVerified: boolean
}

interface RegisterPayload {
  employeeId: string
  email: string
  password: string
  role: UserRole
}

interface LoginPayload {
  email: string
  password: string
}

interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<{ message: string }>
  logout: () => Promise<void>
}

// ─── Axios base config ────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: '/api',
  withCredentials: true, // send httpOnly cookies automatically
})

// ─── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Bootstrap: check if there's an active session on mount
  useEffect(() => {
<<<<<<< HEAD
=======
    const savedToken = localStorage.getItem('token')
    if (savedToken) {
      api.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`
    }

>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
    api
      .get<{ success: boolean; data: AuthUser }>('/auth/me')
      .then((res) => {
        if (res.data.success) setUser(res.data.data)
      })
      .catch(() => {
        // Not authenticated — silently clear state
<<<<<<< HEAD
=======
        localStorage.removeItem('token')
        delete api.defaults.headers.common['Authorization']
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
        setUser(null)
      })
      .finally(() => setIsLoading(false))
  }, [])

  const login = useCallback(async (payload: LoginPayload): Promise<void> => {
    const res = await api.post<{ success: boolean; data: AuthUser & { token: string } }>(
      '/auth/signin',
      payload,
    )
    const { token, ...userData } = res.data.data
<<<<<<< HEAD
    // Store token in memory for Bearer-based requests if needed
    if (token) {
=======
    // Store token in memory & localStorage for requests
    if (token) {
      localStorage.setItem('token', token)
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    }
    setUser(userData)
  }, [])

  const register = useCallback(
    async (payload: RegisterPayload): Promise<{ message: string }> => {
      const res = await api.post<{ success: boolean; message: string }>(
        '/auth/signup',
        payload,
      )
      return { message: res.data.message }
    },
    [],
  )

  const logout = useCallback(async (): Promise<void> => {
<<<<<<< HEAD
    await api.post('/auth/logout')
    delete api.defaults.headers.common['Authorization']
    setUser(null)
=======
    try {
      await api.post('/auth/logout')
    } catch {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('token')
      delete api.defaults.headers.common['Authorization']
      setUser(null)
    }
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an <AuthProvider>')
  return ctx
}

export default AuthContext
