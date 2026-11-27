import { AUTH_API_URL } from '../config'
import type { RegisterRequest, User } from '../types/api'
import { request } from './http'

export function createDoctor(data: RegisterRequest): Promise<User> {
  return request<User>(AUTH_API_URL, '/api/admin/doctors', {
    method: 'POST',
    body: data,
  })
}