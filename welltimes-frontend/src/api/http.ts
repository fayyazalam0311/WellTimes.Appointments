import { getToken } from '../auth/session'

export class ApiError extends Error {
  status: number
  traceId?: string

  constructor(status: number, message: string, traceId?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.traceId = traceId
  }
}

type UnauthorizedHandler = () => void

let unauthorizedHandler: UnauthorizedHandler | null = null

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  auth?: boolean
}

type ErrorBody = {
  message?: string
  traceId?: string
  errors?: Record<string, string[]>
}

function fallbackMessage(status: number): string {
  if (status === 401) return 'Your session has expired. Please sign in again.'
  if (status === 403) return 'You do not have permission to do that.'
  if (status === 404) return 'We could not find what you asked for.'
  if (status >= 500) return 'Something went wrong on our side. Please try again.'
  return 'Something went wrong. Please try again.'
}

async function toApiError(response: Response): Promise<ApiError> {
  let body: ErrorBody = {}

  try {
    body = (await response.json()) as ErrorBody
  } catch {
    // Some responses (401, 403) have no body. That is fine.
  }

  if (body.message) {
    return new ApiError(response.status, body.message, body.traceId)
  }

  const firstValidationMessage = body.errors ? Object.values(body.errors).flat()[0] : undefined
  if (firstValidationMessage) {
    return new ApiError(response.status, firstValidationMessage, body.traceId)
  }

  return new ApiError(response.status, fallbackMessage(response.status), body.traceId)
}

export async function request<T>(
  baseUrl: string,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = 'GET', body, auth = true } = options

  const headers: Record<string, string> = { Accept: 'application/json' }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (auth) {
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  let response: Response

  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.')
  }

  if (response.ok) {
    if (response.status === 204) return undefined as T
    return (await response.json()) as T
  }

  const error = await toApiError(response)

  if (response.status === 401 && auth) {
    unauthorizedHandler?.()
  }

  throw error
}