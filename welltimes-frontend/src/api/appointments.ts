import { APPOINTMENT_API_URL } from '../config'
import type {
  Appointment,
  BookAppointmentRequest,
  CreateSlotRequest,
  Slot,
  UpdateSlotRequest,
} from '../types/api'
import { request } from './http'

export function getAvailableSlots(): Promise<Slot[]> {
  return request<Slot[]>(APPOINTMENT_API_URL, '/api/slots/available')
}

export function getMySlots(): Promise<Slot[]> {
  return request<Slot[]>(APPOINTMENT_API_URL, '/api/slots/mine')
}

export function createSlot(data: CreateSlotRequest): Promise<Slot> {
  return request<Slot>(APPOINTMENT_API_URL, '/api/slots', {
    method: 'POST',
    body: data,
  })
}

export function updateSlot(id: string, data: UpdateSlotRequest): Promise<Slot> {
  return request<Slot>(APPOINTMENT_API_URL, `/api/slots/${id}`, {
    method: 'PUT',
    body: data,
  })
}

export function deleteSlot(id: string): Promise<void> {
  return request<void>(APPOINTMENT_API_URL, `/api/slots/${id}`, {
    method: 'DELETE',
  })
}

export function bookAppointment(data: BookAppointmentRequest): Promise<Appointment> {
  return request<Appointment>(APPOINTMENT_API_URL, '/api/appointments', {
    method: 'POST',
    body: data,
  })
}

export function getMyAppointments(): Promise<Appointment[]> {
  return request<Appointment[]>(APPOINTMENT_API_URL, '/api/appointments/my')
}

export function getDoctorAppointments(): Promise<Appointment[]> {
  return request<Appointment[]>(APPOINTMENT_API_URL, '/api/appointments/doctor')
}

export function cancelAppointment(id: string): Promise<Appointment> {
  return request<Appointment>(APPOINTMENT_API_URL, `/api/appointments/${id}/cancel`, {
    method: 'POST',
  })
}