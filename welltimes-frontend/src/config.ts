function requireEnv(name: string): string {
  const value = import.meta.env[name]

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`)
  }

  return value as string
}

export const AUTH_API_URL = requireEnv('VITE_AUTH_API_URL')
export const APPOINTMENT_API_URL = requireEnv('VITE_APPOINTMENT_API_URL')
export const AGGREGATE_API_URL = requireEnv('VITE_AGGREGATE_API_URL')