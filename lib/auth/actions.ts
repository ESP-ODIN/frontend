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
import { clearSession, setSession } from "@/lib/auth/session"
import { ROUTES } from "@/lib/navigation/routes"

export async function loginAction(payload: LoginPayload): Promise<AuthResult> {
  const result = await login(payload)
  if (!result.ok) return result

  await setSession(result.token, result.refreshToken)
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
    await setSession(session.token, session.refreshToken)
  } else {
    await setSession(result.token)
  }
  return { ok: true }
}

export async function logoutAction(): Promise<void> {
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
