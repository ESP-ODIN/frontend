// Service auth : connexion, inscription, disponibilité, mot de passe.

import { ApiError, apiData, apiRequest } from "@/lib/api/http"
import type { SessionProfile } from "@/lib/auth/session"

export type AvailabilityField = "email" | "username"

export type AuthResult =
  { ok: true } | { ok: false; error: string; field?: AvailabilityField }

type TokenResult =
  | {
      ok: true
      token: string
      refreshToken?: string
      profile?: SessionProfile
    }
  | { ok: false; error: string; field?: AvailabilityField }

export type LoginPayload = { email: string; password: string }

export type RegisterPayload = {
  username: string
  first_name: string
  last_name: string
  date_of_birth: string
  email: string
  password: string
}

export type ResetPasswordPayload = { token: string; password: string }

type ApiUser = {
  id: string
  username?: string
  first_name?: string
  last_name?: string
  created_at?: string
}

type ApiTokens = {
  access_token?: string
  token?: string
  refresh_token?: string
  user?: ApiUser
}

function toSessionProfile(
  user: ApiUser | undefined
): SessionProfile | undefined {
  if (!user?.id) return undefined
  return {
    id: user.id,
    username: user.username || undefined,
    firstName: user.first_name || undefined,
    lastName: user.last_name || undefined,
    createdAt: user.created_at,
  }
}

const ERROR_MESSAGES: Record<number, string> = {
  400: "Invalid email or password format.",
  401: "Incorrect email or password.",
  409: "An account already exists with this email.",
  429: "Too many attempts, please try again later.",
}

const UNEXPECTED_ERROR = "An unexpected error occurred."
const NETWORK_ERROR = "Network error. Please try again later."

function toFailure(error: unknown): { ok: false; error: string } {
  if (!(error instanceof ApiError)) return { ok: false, error: NETWORK_ERROR }
  return { ok: false, error: ERROR_MESSAGES[error.status] ?? UNEXPECTED_ERROR }
}

async function requestTokens(
  path: "/login" | "/register",
  payload: LoginPayload | RegisterPayload
): Promise<TokenResult> {
  try {
    const tokens = await apiData<ApiTokens | undefined>("auth", path, {
      method: "POST",
      body: payload,
    })
    const token = tokens?.access_token ?? tokens?.token
    if (!token) return { ok: false, error: UNEXPECTED_ERROR }
    return {
      ok: true,
      token,
      refreshToken: tokens?.refresh_token,
      profile: toSessionProfile(tokens?.user),
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      return error.message.includes("username")
        ? {
            ok: false,
            error: "This username is already taken.",
            field: "username",
          }
        : { ok: false, error: ERROR_MESSAGES[409], field: "email" }
    }
    return toFailure(error)
  }
}

export function login(payload: LoginPayload): Promise<TokenResult> {
  return requestTokens("/login", payload)
}

export function register(payload: RegisterPayload): Promise<TokenResult> {
  return requestTokens("/register", payload)
}

export async function checkAvailability(
  field: AvailabilityField,
  value: string
): Promise<boolean | null> {
  try {
    const query = new URLSearchParams({ [field]: value })
    const result = await apiData<{
      email_available?: boolean
      username_available?: boolean
    }>("auth", `/availability?${query}`)
    return (
      (field === "email"
        ? result.email_available
        : result.username_available) ?? null
    )
  } catch {
    return null
  }
}

export async function requestPasswordReset(email: string): Promise<AuthResult> {
  try {
    await apiRequest("auth", "/forgot-password", {
      method: "POST",
      body: { email },
    })
    return { ok: true }
  } catch (error) {
    if (error instanceof ApiError && error.status === 400)
      return { ok: false, error: "Please enter a valid email address." }
    return toFailure(error)
  }
}

export async function resetPassword({
  token,
  password,
}: ResetPasswordPayload): Promise<AuthResult> {
  try {
    await apiRequest("auth", "/reset-password", {
      method: "POST",
      body: { token, new_password: password },
    })
    return { ok: true }
  } catch (error) {
    if (error instanceof ApiError && error.status === 400) {
      return error.message.includes("token")
        ? {
            ok: false,
            error:
              "This reset link is invalid or has expired. Please request a new one.",
          }
        : {
            ok: false,
            error: "Your password must be between 8 and 72 characters.",
          }
    }
    return toFailure(error)
  }
}
