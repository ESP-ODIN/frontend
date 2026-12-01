// Compte connecté et son affichage.

import { cache } from "react"

import { fetchMe } from "@/lib/api/auth/me"
import { getSessionAccount, getSessionToken } from "@/lib/auth/session"

export type CurrentUser = {
  id: string
  email?: string
  username?: string
  firstName?: string
  lastName?: string
  bio?: string
  githubUrl?: string
  createdAt?: string
  source: "api" | "jwt"
}

export type AccountDisplay = {
  title: string
  handle?: string
  complete: boolean
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const account = await getSessionAccount()
  if (!account) return null

  const token = await getSessionToken()
  const me = token ? await fetchMe(token) : null
  if (!me)
    return { id: account.id, email: account.email ?? undefined, source: "jwt" }

  return {
    id: me.id,
    email: me.email,
    username: me.username || undefined,
    firstName: me.first_name || undefined,
    lastName: me.last_name || undefined,
    bio: me.bio || undefined,
    githubUrl: me.github_url || undefined,
    createdAt: me.created_at,
    source: "api",
  }
})

export function accountDisplay(user: CurrentUser): AccountDisplay {
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ")
  const handle = user.username ? `@${user.username}` : undefined
  return {
    title: fullName || handle || user.email || "My account",
    handle: fullName ? handle : undefined,
    complete: user.source === "api",
  }
}

export async function getAccountDisplay(): Promise<AccountDisplay | null> {
  const user = await getCurrentUser()
  return user ? accountDisplay(user) : null
}
