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

export type AppointmentOverview = Appointment & {
  patientEmail: string | null
  doctorEmail: string | null
}

export type AppointmentOverviewList = {
  items: AppointmentOverview[]
  warnings: string[]
}

export type PagedResponse<T> = {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
}

export type MembershipPlan = {
  id: string
  name: string
  description: string
  price: number
  durationDays: number
  maxActiveBookings: number
  isActive: boolean
  createdAtUtc: string
  updatedAtUtc: string | null
}

export type MembershipPlanInput = {
  name: string
  description: string
  price: number
  durationDays: number
  maxActiveBookings: number
}

export type UpdateMembershipPlanRequest = MembershipPlanInput & {
  isActive: boolean
}

export type MembershipStatus = 'Active' | 'Cancelled' | 'Expired'

export type Membership = {
  id: string
  userId: string
  userFullName: string
  userEmail: string
  planId: string
  planName: string
  planPrice: number
  maxActiveBookings: number
  startDateUtc: string
  endDateUtc: string
  status: MembershipStatus
  createdAtUtc: string
  updatedAtUtc: string | null
  cancelledAtUtc: string | null
}

export type SubscribeToPlanRequest = {
  planId: string
}

export type UpdateMembershipRequest = {
  planId: string
  endDate: string
}

export type ApiErrorBody = {
  status: number
  message: string
  traceId?: string
}