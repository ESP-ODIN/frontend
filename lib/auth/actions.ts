// Actions serveur d'authentification.

"use server"

import { redirect } from "next/navigation"

import {
  checkAvailability,
  login,
  register,
  requestPasswordReset,
  resetPassword,
  type AuthResult,
  type AvailabilityField,
  type LoginPayload,
  type RegisterPayload,
  type ResetPasswordPayload,
} from "@/lib/api/auth/auth"
import {
  completeOAuthProfile,
  type CompleteProfilePayload,
} from "@/lib/api/auth/oauth"
import { logout } from "@/lib/api/auth/account"
import { ApiUnavailableError, isApiError } from "@/lib/api/http"
import {
  validateBirthDate,
  validateUsername,
} from "@/lib/auth/profile-validation"
import {
  clearSession,
  getRefreshToken,
  getSessionToken,
  setSession,
} from "@/lib/auth/session"
import { ROUTES } from "@/lib/navigation/routes"

export async function loginAction(payload: LoginPayload): Promise<AuthResult> {
  const result = await login(payload)
  if (!result.ok) return result

  await setSession(result.token, result.refreshToken, result.profile)
  return { ok: true }
}

export async function registerAction(
  payload: RegisterPayload
): Promise<AuthResult> {
  const result = await register(payload)
  if (!result.ok) return result

  const session = await login({
    email: payload.email,
    password: payload.password,
  })
  if (session.ok) {
    await setSession(
      session.token,
      session.refreshToken,
      session.profile ?? result.profile
    )
  } else {
    await setSession(result.token, undefined, result.profile)
  }
  return { ok: true }
}

// Révoque le refresh token côté API (ou tous, "everywhere"), puis efface les cookies.
export async function logoutAction(everywhere = false): Promise<void> {
  const [token, refreshToken] = await Promise.all([
    getSessionToken(),
    getRefreshToken(),
  ])
  if (token && refreshToken)
    await logout(refreshToken, token, everywhere).catch(() => undefined)
  await clearSession()
  redirect(ROUTES.home)
}

export async function checkAvailabilityAction(
  field: AvailabilityField,
  value: string
): Promise<boolean | null> {
  return checkAvailability(field, value)
}

export async function forgotPasswordAction(email: string): Promise<AuthResult> {
  return requestPasswordReset(email)
}

export async function resetPasswordAction(
  payload: ResetPasswordPayload
): Promise<AuthResult> {
  return resetPassword(payload)
}

export async function completeProfileAction(
  payload: CompleteProfilePayload
): Promise<AuthResult> {
  const token = await getSessionToken()
  if (!token)
    return {
      ok: false,
      error: "Your session has expired. Please sign in again.",
    }

  const invalid =
    validateUsername(payload.username) ??
    validateBirthDate(payload.date_of_birth)
  if (invalid) return { ok: false, error: invalid }

  try {
    await completeOAuthProfile(
      { ...payload, username: payload.username.trim() },
      token
    )
    return { ok: true }
  } catch (error) {
    if (isApiError(error, 409))
      return {
        ok: false,
        error: "This username is already taken.",
        field: "username",
      }
    if (error instanceof ApiUnavailableError || isApiError(error, 404))
      return {
        ok: false,
        error: "Completing your profile isn't available yet.",
      }
    return { ok: false, error: "An unexpected error occurred." }
  }
}
