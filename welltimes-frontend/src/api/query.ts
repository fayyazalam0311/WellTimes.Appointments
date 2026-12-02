type QueryValue = string | number | boolean | undefined | null

export function toQuery(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value))
    }
  }

  const text = search.toString()
  return text ? `?${text}` : ''
}