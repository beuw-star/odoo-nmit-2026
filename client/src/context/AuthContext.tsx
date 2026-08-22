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
    api
      .get<{ success: boolean; data: AuthUser }>('/auth/me')
      .then((res) => {
        if (res.data.success) setUser(res.data.data)
      })
      .catch(() => {
        // Not authenticated — silently clear state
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
    // Store token in memory for Bearer-based requests if needed
    if (token) {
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
    await api.post('/auth/logout')
    delete api.defaults.headers.common['Authorization']
    setUser(null)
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
