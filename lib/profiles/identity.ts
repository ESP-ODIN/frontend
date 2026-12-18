// Identité d'une personne : profil social, compte connecté et agents publiés.

import { cache } from "react"

import type { Agent } from "@/lib/agents/types"
import { shortCreatorId } from "@/lib/agents/creator"
import { getCreatorAgents } from "@/lib/api/catalog/agents"
import { getPublicProfile } from "@/lib/api/social/profiles"
import { getCurrentUser } from "@/lib/auth/current-user"
import { getSessionToken } from "@/lib/auth/session"

export type ProfileIdentity = {
  id: string
  username?: string
  fullName?: string
  bio?: string
  githubUrl?: string
  avatarUrl?: string
  followersCount?: number
  followingCount?: number
  joinedAt?: string
  isMe: boolean
  // Mon profil social existe : bio et GitHub peuvent être modifiés.
  editable: boolean
  viewerId: string | null
  known: boolean
}

export function identityTitle(
  identity: Pick<ProfileIdentity, "id" | "username" | "fullName">
): string {
  return identity.username
    ? `@${identity.username}`
    : (identity.fullName ?? shortCreatorId(identity.id))
}

type ProfileContext = {
  identity: ProfileIdentity
  agents: Agent[]
}

export const getProfileContext = cache(
  async (id: string): Promise<ProfileContext> => {
    const [account, token] = await Promise.all([
      getCurrentUser(),
      getSessionToken(),
    ])
    const [agents, profile] = await Promise.all([
      getCreatorAgents(id).catch(() => [] as Agent[]),
      getPublicProfile(id, token),
    ])
    const me = account?.id === id ? account : null

    const username = profile?.username ?? me?.username
    const fullName =
      profile?.displayName ??
      me?.displayName ??
      ([me?.firstName, me?.lastName].filter(Boolean).join(" ") || undefined)

    return {
      agents,
      identity: {
        id,
        username,
        fullName,
        bio: profile?.bio,
        githubUrl: profile?.githubUrl,
        avatarUrl: profile?.avatarUrl,
        followersCount: profile?.followersCount,
        followingCount: profile?.followingCount,
        joinedAt: me?.createdAt ?? profile?.createdAt,
        isMe: me !== null,
        editable: me?.profileStatus === "ok",
        viewerId: account?.id ?? null,
        known: Boolean(username || fullName),
      },
    }
  }
)
