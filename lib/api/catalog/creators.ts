// Service marketplace : GET /catalog/creators/:id, le profil d'un créateur.

import { cache } from "react"

import { apiData } from "@/lib/api/http"

type CreatorProfile = {
  id: string
  username?: string
  firstName?: string
  lastName?: string
  bio?: string
  followersCount?: number
  githubUrl?: string
  createdAt?: string
}

type ApiCreator = {
  id: string
  username?: string
  first_name?: string
  last_name?: string
  bio?: string | null
  followers_count?: number
  github_url?: string | null
  created_at?: string
}

export const getCreatorProfile = cache(
  async (id: string): Promise<CreatorProfile | null> => {
    try {
      const creator = await apiData<ApiCreator>(
        "marketplace",
        `/catalog/creators/${encodeURIComponent(id)}`
      )
      return {
        id: creator.id,
        username: creator.username || undefined,
        firstName: creator.first_name || undefined,
        lastName: creator.last_name || undefined,
        bio: creator.bio || undefined,
        followersCount: creator.followers_count,
        githubUrl: creator.github_url || undefined,
        createdAt: creator.created_at,
      }
    } catch {
      return null
    }
  }
)
