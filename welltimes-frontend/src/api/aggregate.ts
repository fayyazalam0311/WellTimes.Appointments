import { AGGREGATE_API_URL } from '../config'
import type { AppointmentOverviewList } from '../types/api'
import { request } from './http'

export function getAppointmentOverview(): Promise<AppointmentOverviewList> {
  return request<AppointmentOverviewList>(AGGREGATE_API_URL, '/api/aggregate/appointments')
}