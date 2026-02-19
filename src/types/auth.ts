export type UserRole = 'viewer' | 'editor' | 'admin'

export type LoginRequest = { email: string; password: string }
export type LoginResponse = { token: string; role: UserRole }
