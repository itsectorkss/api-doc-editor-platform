import axios from 'axios'
import { useAuthStore } from '@/stores/auth'

export const http = axios.create({
  baseURL: '/',
  timeout: 12_000,
})

http.interceptors.request.use((config) => {
  const auth = useAuthStore()
  const token = auth.token
  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (r) => r,
  (error) => {
    // normalize error shape for UI
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Network error'
    return Promise.reject(new Error(message))
  }
)
