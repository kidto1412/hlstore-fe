import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'

const API_BASE = (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '/api'

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null
  const direct = localStorage.getItem('token')
  if (direct && direct !== 'undefined' && direct !== 'null') return direct
  try {
    const persisted = JSON.parse(localStorage.getItem('topup-auth') || '{}')
    const tok = persisted?.state?.token
    if (tok && tok !== 'undefined' && tok !== 'null') return tok
  } catch {
    // ignore
  }
  return null
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getStoredToken()
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      localStorage.removeItem('topup-auth')
      if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  },
)

export interface ApiResponse<T = unknown> {
  status: boolean
  data: T
  message: string
}
