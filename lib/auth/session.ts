// Cookies de session : écriture, lecture du token, du JWT et du compte connecté.

import { cookies } from "next/headers"

import { expiresWithin, readAccessClaims } from "@/lib/auth/jwt"
import {
  ACCOUNT_COOKIE,
  REFRESH_COOKIE,
  SESSION_COOKIE,
  SESSION_COOKIE_OPTIONS,
  SESSION_COOKIES,
} from "@/lib/auth/session-cookies"

// Ce que l'API auth renvoie du compte à la connexion et à l'inscription.
export type SessionProfile = {
  id: string
  username?: string
  firstName?: string
  lastName?: string
  createdAt?: string
}

export async function setSession(
  token: string,
  refreshToken?: string,
  profile?: SessionProfile
) {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, SESSION_COOKIE_OPTIONS)
  if (refreshToken)
    cookieStore.set(REFRESH_COOKIE, refreshToken, SESSION_COOKIE_OPTIONS)
  if (profile)
    cookieStore.set(
      ACCOUNT_COOKIE,
      JSON.stringify(profile),
      SESSION_COOKIE_OPTIONS
    )
}

export async function isAuthenticated(): Promise<boolean> {
  return (await getSessionAccount()) !== null
}

export async function getSessionToken(): Promise<string | null> {
  const cookieStore = await cookies()
  return cookieStore.get(SESSION_COOKIE)?.value ?? null
}

export async function getRefreshToken(): Promise<string | null> {
  const cookieStore = await cookies()
  return cookieStore.get(REFRESH_COOKIE)?.value ?? null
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

// Le compte gardé à la connexion, seulement s'il est bien celui du token.
export async function getSessionProfile(
  accountId: string
): Promise<SessionProfile | null> {
  const cookieStore = await cookies()
  const raw = cookieStore.get(ACCOUNT_COOKIE)?.value
  if (!raw) return null
  try {
    const profile = JSON.parse(raw) as SessionProfile
    return profile.id === accountId ? profile : null
  } catch {
    return null
  }
}

export async function clearSession() {
  const cookieStore = await cookies()
  for (const name of SESSION_COOKIES) cookieStore.delete(name)
}
