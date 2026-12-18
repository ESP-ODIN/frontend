// Client HTTP commun aux trois services du backend (marketplace, auth, social).

const BASE_URLS = {
  marketplace: process.env.MARKETPLACE_API_URL,
  auth: process.env.AUTH_API_URL,
  social: process.env.SOCIAL_API_URL,
} as const

type ApiService = keyof typeof BASE_URLS

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    // Précisions renvoyées par certains services (ex. le champ refusé à la publication).
    readonly details?: unknown
  ) {
    super(message)
  }
}

export class ApiUnavailableError extends Error {}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  body?: unknown
  token?: string | null
  timeoutMs?: number
}

export async function apiRequest<T>(
  service: ApiService,
  path: string,
  { method = "GET", body, token, timeoutMs = 8000 }: RequestOptions = {}
): Promise<T> {
  const baseUrl = BASE_URLS[service]
  if (!baseUrl) throw new ApiUnavailableError(`${service} API URL is not set`)

  let response: Response
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    })
  } catch {
    throw new ApiUnavailableError(`${service} API is unreachable`)
  }

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as {
      error?: string
      message?: string
      details?: unknown
    } | null
    throw new ApiError(
      payload?.error ?? payload?.message ?? response.statusText,
      response.status,
      payload?.details
    )
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export async function apiData<T>(
  service: ApiService,
  path: string,
  options?: RequestOptions
): Promise<T> {
  const { data } = await apiRequest<{ data: T }>(service, path, options)
  return data
}

export function isApiError(error: unknown, ...statuses: number[]): boolean {
  return error instanceof ApiError && statuses.includes(error.status)
}
