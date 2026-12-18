// Service social : profils publics, mon profil et sa mise à jour.

import { cache } from "react"

import { apiRequest, isApiError } from "@/lib/api/http"

type ApiProfile = {
  user_id: string
  username: string
  display_name: string | null
  bio: string | null
  avatar_url: string | null
  github_url: string | null
  created_at: string
  updated_at: string
}

type ApiPublicProfile = ApiProfile & {
  followers_count?: number
  following_count?: number
  is_following?: boolean
}

export type SocialProfile = {
  id: string
  username: string
  displayName?: string
  bio?: string
  avatarUrl?: string
  githubUrl?: string
  createdAt?: string
  followersCount?: number
  followingCount?: number
  isFollowing?: boolean
}

// Champs modifiables par PATCH /profiles/me : une chaîne vide efface le champ.
export type ProfilePatch = {
  display_name?: string
  bio?: string
  avatar_url?: string
  github_url?: string
}

const TIMEOUT_MS = 4000
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function toProfile(profile: ApiPublicProfile): SocialProfile {
  return {
    id: profile.user_id,
    username: profile.username,
    displayName: profile.display_name?.trim() || undefined,
    bio: profile.bio?.trim() || undefined,
    avatarUrl: profile.avatar_url || undefined,
    githubUrl: profile.github_url || undefined,
    createdAt: profile.created_at,
    followersCount: profile.followers_count,
    followingCount: profile.following_count,
    isFollowing: profile.is_following,
  }
}

export const getPublicProfile = cache(
  async (
    userId: string,
    token?: string | null
  ): Promise<SocialProfile | null> => {
    if (!UUID_RE.test(userId)) return null
    try {
      const profile = await apiRequest<ApiPublicProfile>(
        "social",
        `/profiles/${encodeURIComponent(userId)}`,
        { token, timeoutMs: TIMEOUT_MS }
      )
      return toProfile(profile)
    } catch {
      return null
    }
  }
)

// Profils de plusieurs personnes, sans échouer si l'un d'eux manque.
export async function getPublicProfiles(
  userIds: string[]
): Promise<Map<string, SocialProfile>> {
  const ids = [...new Set(userIds)]
  const profiles = await Promise.all(ids.map((id) => getPublicProfile(id)))
  return new Map(
    profiles.flatMap((profile) => (profile ? [[profile.id, profile]] : []))
  )
}

export const getMyProfile = cache(
  async (token: string): Promise<SocialProfile | null> => {
    try {
      const profile = await apiRequest<ApiProfile>("social", "/profiles/me", {
        token,
        timeoutMs: TIMEOUT_MS,
      })
      return toProfile(profile)
    } catch (error) {
      if (isApiError(error, 404)) return null
      throw error
    }
  }
)

export async function updateMyProfile(
  patch: ProfilePatch,
  token: string
): Promise<SocialProfile> {
  const profile = await apiRequest<ApiProfile>("social", "/profiles/me", {
    method: "PATCH",
    body: patch,
    token,
    timeoutMs: TIMEOUT_MS,
  })
  return toProfile(profile)
}
