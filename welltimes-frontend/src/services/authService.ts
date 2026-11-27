import { apiRequest } from '../api/client'

export type LoginRequest = {
  email: string
  password: string
}

export type RegisterRequest = {
  fullName: string
  email: string
  password: string
}

export type AuthResponse = {
  token: string
  user: {
    id: string
    fullName: string
    email: string
    role: 'patient' | 'doctor' | 'admin'
  }
}

export async function loginUser(credentials: LoginRequest): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/Auth/login', {
    method: 'POST',
    body: credentials,
  })
}

export async function registerUser(details: RegisterRequest): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/Auth/register', {
    method: 'POST',
    body: details,
  })
}