import { AUTH_API_URL } from '../config'
import type { LoginRequest, LoginResponse, RegisterRequest, User } from '../types/api'
import { request } from './http'

export function login(data: LoginRequest): Promise<LoginResponse> {
  return request<LoginResponse>(AUTH_API_URL, '/api/auth/login', {
    method: 'POST',
    body: data,
    auth: false,
  })
}

export function register(data: RegisterRequest): Promise<User> {
  return request<User>(AUTH_API_URL, '/api/auth/register', {
    method: 'POST',
    body: data,
    auth: false,
  })
}