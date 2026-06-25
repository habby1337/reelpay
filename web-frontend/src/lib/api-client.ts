/**
 * Thin HTTP client for the future edge-api backend.
 *
 * Right now the feature API modules return mocked data, but everything is routed
 * through this client so that swapping a mock for a real call later is a one-line
 * change. JWT auth is ready to go: set the token with `setAuthToken()` and it will
 * be attached as an `Authorization: Bearer <token>` header on every request.
 */

export const API_BASE_URL = import.meta.env.VITE_EDGE_API_URL 

let authToken: string | null = null

/** Inject a JWT (e.g. after login). Pass `null` to clear it on logout. */
export function setAuthToken(token: string | null) {
  authToken = token
}

export function getAuthToken(): string | null {
  return authToken
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

function buildHeaders(extra?: HeadersInit): Headers {
  const headers = new Headers(extra)
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`)
  }
  return headers
}

/**
 * Generic JSON request helper. The feature modules can call this once the real
 * edge-api is wired up, e.g. `apiRequest<Film[]>('/films')`.
 */
export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: buildHeaders(init?.headers),
  })

  if (!res.ok) {
    throw new ApiError(res.status, `Request to ${path} failed with status ${res.status}`)
  }

  return (await res.json()) as T
}

/** Simulate network latency for the mock layer. */
export function delay(ms = 600): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
