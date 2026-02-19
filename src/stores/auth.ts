import { defineStore } from 'pinia'
import type { UserRole } from '@/types/auth'
import { authApi } from '@/api/authApi'

const LS_TOKEN = 'api-doc-editor.token'
const LS_ROLE = 'api-doc-editor.role'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: '' as string,
    role: 'viewer' as UserRole,
    loading: false,
    error: '' as string,
    hydrated: false,
  }),
  getters: {
    isAuthenticated: (s) => Boolean(s.token),
    canEdit: (s) => s.role === 'editor' || s.role === 'admin',
    canPublish: (s) => s.role === 'admin',
    isAdmin: (s) => s.role === 'admin',
  },
  actions: {
    hydrate() {
      if (this.hydrated) return
      this.token = localStorage.getItem(LS_TOKEN) ?? ''
      this.role = (localStorage.getItem(LS_ROLE) as UserRole) ?? 'viewer'
      this.hydrated = true
    },
    async login(email: string, password: string) {
      this.loading = true
      this.error = ''
      try {
        const res = await authApi.login({ email, password })
        this.token = res.token
        this.role = res.role
        localStorage.setItem(LS_TOKEN, res.token)
        localStorage.setItem(LS_ROLE, res.role)
      } catch (e: any) {
        this.error = e?.message ?? 'Login failed'
        throw e
      } finally {
        this.loading = false
      }
    },
    logout() {
      this.token = ''
      this.role = 'viewer'
      localStorage.removeItem(LS_TOKEN)
      localStorage.removeItem(LS_ROLE)
    },
  },
})
