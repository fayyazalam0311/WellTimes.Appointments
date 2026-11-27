export type Role = 'Admin' | 'Doctor' | 'Patient'

export type User = {
  id: string
  fullName: string
  email: string
  role: Role
}

export type RegisterRequest = {
  fullName: string
  email: string
  password: string
}

export type LoginRequest = {
  email: string
  password: string
}

export type LoginResponse = {
  accessToken: string
  expiresAtUtc: string
  user: User
}

export type Slot = {
  id: string
  doctorId: string
  doctorName: string
  startTimeUtc: string
  endTimeUtc: string
  isBooked: boolean
}

export type CreateSlotRequest = {
  startTime: string
  endTime: string
}

export type UpdateSlotRequest = {
  startTime: string
  endTime: string
}

export type BookAppointmentRequest = {
  slotId: string
}

export type AppointmentStatus = 'Booked' | 'Cancelled'

export type Appointment = {
  id: string
  slotId: string
  patientId: string
  patientName: string
  doctorId: string
  doctorName: string
  startTimeUtc: string
  endTimeUtc: string
  status: AppointmentStatus
  createdAtUtc: string
  cancelledAtUtc: string | null
}

export type ApiErrorBody = {
  status: number
  message: string
  traceId?: string
}