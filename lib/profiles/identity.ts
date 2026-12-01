// Identité d'une personne, assemblée depuis le compte, son profil et ses agents.

import { cache } from "react"

import type { Agent } from "@/lib/agents/types"
import { shortCreatorId } from "@/lib/agents/creator"
import { getCreatorAgents } from "@/lib/api/catalog/agents"
import { getCreatorProfile } from "@/lib/api/catalog/creators"
import { getCurrentUser } from "@/lib/auth/current-user"

export type ProfileIdentity = {
  id: string
  username?: string
  fullName?: string
  bio?: string
  githubUrl?: string
  followersCount?: number
  joinedAt?: string
  isMe: boolean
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
    const [agents, profile, account] = await Promise.all([
      getCreatorAgents(id),
      getCreatorProfile(id),
      getCurrentUser(),
    ])
    const me = account?.id === id ? account : null
    const fromAgents = agents.find(
      (agent) => agent.creator_username || agent.creator_name
    )

    const username =
      me?.username ?? profile?.username ?? fromAgents?.creator_username
    const fullName =
      [me?.firstName ?? profile?.firstName, me?.lastName ?? profile?.lastName]
        .filter(Boolean)
        .join(" ") || fromAgents?.creator_name

    return {
      agents,
      identity: {
        id,
        username,
        fullName: fullName || undefined,
        bio: me?.bio ?? profile?.bio,
        githubUrl: me?.githubUrl ?? profile?.githubUrl,
        followersCount: profile?.followersCount,
        joinedAt: me?.createdAt ?? profile?.createdAt,
        isMe: me !== null,
        viewerId: account?.id ?? null,
        known: Boolean(username || fullName),
      },
    }
  }
)
