// Cookies de session : écriture, lecture du token et du JWT.

import { cookies } from "next/headers"

import { expiresWithin, readAccessClaims } from "@/lib/auth/jwt"
import {
  REFRESH_COOKIE,
  SESSION_COOKIE,
  SESSION_COOKIE_OPTIONS,
} from "@/lib/auth/session-cookies"

export async function setSession(token: string, refreshToken?: string) {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, SESSION_COOKIE_OPTIONS)
  if (refreshToken)
    cookieStore.set(REFRESH_COOKIE, refreshToken, SESSION_COOKIE_OPTIONS)
}

export async function isAuthenticated(): Promise<boolean> {
  return (await getSessionAccount()) !== null
}

export async function getSessionToken(): Promise<string | null> {
  const cookieStore = await cookies()
  return cookieStore.get(SESSION_COOKIE)?.value ?? null
}

type SessionAccount = { id: string; email: string | null }

// Le proxy rafraîchit le token avant expiration : un token expiré ici veut dire
// que le rafraîchissement a échoué, la personne n'est donc plus connectée.
export async function getSessionAccount(): Promise<SessionAccount | null> {
  const cookieStore = await cookies()
  const claims = readAccessClaims(cookieStore.get(SESSION_COOKIE)?.value)
  if (!claims || expiresWithin(claims, 0)) return null
  return { id: claims.id, email: claims.email }
}

export async function clearSession() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
  cookieStore.delete(REFRESH_COOKIE)
}
