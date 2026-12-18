// Compte connecté et son affichage : JWT, compte gardé à la connexion et profil social.

import { cache } from "react"

import { getMyProfile, type SocialProfile } from "@/lib/api/social/profiles"
import {
  getSessionAccount,
  getSessionProfile,
  getSessionToken,
} from "@/lib/auth/session"

// "missing" : pas de profil dans le service social, PATCH /profiles/me renverra 404.
export type ProfileStatus = "ok" | "missing" | "unavailable"

export type CurrentUser = {
  id: string
  email?: string
  username?: string
  displayName?: string
  firstName?: string
  lastName?: string
  bio?: string
  githubUrl?: string
  avatarUrl?: string
  createdAt?: string
  profileStatus: ProfileStatus
  source: "api" | "jwt"
}

export type AccountDisplay = {
  title: string
  handle?: string
  complete: boolean
}

async function loadProfile(
  token: string | null
): Promise<{ profile: SocialProfile | null; status: ProfileStatus }> {
  if (!token) return { profile: null, status: "unavailable" }
  try {
    const profile = await getMyProfile(token)
    return { profile, status: profile ? "ok" : "missing" }
  } catch {
    return { profile: null, status: "unavailable" }
  }
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const account = await getSessionAccount()
  if (!account) return null

  const [token, stored] = await Promise.all([
    getSessionToken(),
    getSessionProfile(account.id),
  ])
  const { profile, status } = await loadProfile(token)

  return {
    id: account.id,
    email: account.email ?? undefined,
    username: profile?.username ?? stored?.username,
    displayName: profile?.displayName,
    firstName: stored?.firstName,
    lastName: stored?.lastName,
    bio: profile?.bio,
    githubUrl: profile?.githubUrl,
    avatarUrl: profile?.avatarUrl,
    createdAt: stored?.createdAt ?? profile?.createdAt,
    profileStatus: status,
    source: profile || stored ? "api" : "jwt",
  }
})

export function fullName(user: Pick<CurrentUser, "firstName" | "lastName">) {
  return [user.firstName, user.lastName].filter(Boolean).join(" ")
}

export function accountDisplay(user: CurrentUser): AccountDisplay {
  const name = user.displayName || fullName(user)
  const handle = user.username ? `@${user.username}` : undefined
  return {
    title: name || handle || user.email || "My account",
    handle: name ? handle : undefined,
    complete: user.source === "api",
  }
}

export async function getAccountDisplay(): Promise<AccountDisplay | null> {
  const user = await getCurrentUser()
  return user ? accountDisplay(user) : null
}
