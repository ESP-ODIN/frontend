// Cookies de session : écriture, lecture du token et du JWT.

import { cookies } from "next/headers"

import { REFRESH_COOKIE, SESSION_COOKIE } from "@/lib/auth/session-cookies"

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24,
} as const

export async function setSession(token: string, refreshToken?: string) {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, COOKIE_OPTIONS)
  if (refreshToken)
    cookieStore.set(REFRESH_COOKIE, refreshToken, COOKIE_OPTIONS)
}

export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies()
  return cookieStore.has(SESSION_COOKIE)
}

export async function getSessionToken(): Promise<string | null> {
  const cookieStore = await cookies()
  return cookieStore.get(SESSION_COOKIE)?.value ?? null
}

type SessionAccount = { id: string; email: string | null }

export async function getSessionAccount(): Promise<SessionAccount | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  const payload = token?.split(".")[1]
  if (!payload) return null

  try {
    const claims = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { id?: unknown; email?: unknown }
    if (typeof claims.id !== "string") return null
    return {
      id: claims.id,
      email: typeof claims.email === "string" ? claims.email : null,
    }
  } catch {
    return null
  }
}

export async function clearSession() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
  cookieStore.delete(REFRESH_COOKIE)
}
