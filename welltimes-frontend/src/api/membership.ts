import { AUTH_API_URL } from '../config'
import type {
  Membership,
  MembershipPlan,
  MembershipPlanInput,
  MembershipStatus,
  PagedResponse,
  SubscribeToPlanRequest,
  UpdateMembershipPlanRequest,
  UpdateMembershipRequest,
} from '../types/api'
import { request } from './http'
import { toQuery } from './query'

export type PlanSearchParams = {
  term?: string
  isActive?: boolean
  page: number
  pageSize: number
}

export type MembershipSearchParams = {
  term?: string
  status?: MembershipStatus
  planId?: string
  page: number
  pageSize: number
}

export function getMembershipPlans(includeInactive = false): Promise<MembershipPlan[]> {
  const query = toQuery({ includeInactive: includeInactive ? true : undefined })
  return request<MembershipPlan[]>(AUTH_API_URL, `/api/membership-plans${query}`)
}

export function searchMembershipPlans(params: PlanSearchParams): Promise<PagedResponse<MembershipPlan>> {
  return request<PagedResponse<MembershipPlan>>(
    AUTH_API_URL,
    `/api/membership-plans/search${toQuery({ ...params })}`,
  )
}

export function createMembershipPlan(data: MembershipPlanInput): Promise<MembershipPlan> {
  return request<MembershipPlan>(AUTH_API_URL, '/api/membership-plans', { method: 'POST', body: data })
}

export function updateMembershipPlan(id: string, data: UpdateMembershipPlanRequest): Promise<MembershipPlan> {
  return request<MembershipPlan>(AUTH_API_URL, `/api/membership-plans/${id}`, { method: 'PUT', body: data })
}

export function deleteMembershipPlan(id: string): Promise<void> {
  return request<void>(AUTH_API_URL, `/api/membership-plans/${id}`, { method: 'DELETE' })
}

export function subscribeToPlan(data: SubscribeToPlanRequest): Promise<Membership> {
  return request<Membership>(AUTH_API_URL, '/api/memberships', { method: 'POST', body: data })
}

export function getMyMemberships(): Promise<Membership[]> {
  return request<Membership[]>(AUTH_API_URL, '/api/memberships/me')
}

export function searchMemberships(params: MembershipSearchParams): Promise<PagedResponse<Membership>> {
  return request<PagedResponse<Membership>>(AUTH_API_URL, `/api/memberships/search${toQuery({ ...params })}`)
}

export function updateMembership(id: string, data: UpdateMembershipRequest): Promise<Membership> {
  return request<Membership>(AUTH_API_URL, `/api/memberships/${id}`, { method: 'PUT', body: data })
}

export function cancelMembership(id: string): Promise<void> {
  return request<void>(AUTH_API_URL, `/api/memberships/${id}`, { method: 'DELETE' })
}