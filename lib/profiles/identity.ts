import { cache } from "react"

import type { Agent } from "@/lib/agents/types"
import { shortCreatorId } from "@/lib/agents/creator"
import { getCreatorAgents } from "@/lib/api/agents"
import { getCreatorProfile } from "@/lib/api/creators"
import { getCurrentUser } from "@/lib/auth/current-user"

/**
 * Ce qu'on sait d'une personne, commun au profil utilisateur et au profil créateur. Il n'y a pas
 * de route publique « utilisateur » : on assemble GET /me (si c'est le compte connecté), le profil
 * créateur (GET /catalog/creators/:id, pas encore en place) et ce que ses agents renvoient.
 */
export type ProfileIdentity = {
  id: string
  username?: string
  fullName?: string
  bio?: string
  githubUrl?: string
  followersCount?: number
  /** ISO 8601, date d'inscription. */
  joinedAt?: string
  /** C'est le compte connecté. */
  isMe: boolean
  /** Id du compte connecté, quel que soit le profil affiché (Follow, likes), null sans session. */
  viewerId: string | null
  /** false tant qu'aucune source ne donne ni pseudo ni nom (DevMark). */
  known: boolean
}

/** "@pseudo", sinon le nom, sinon le début de l'id. */
export function identityTitle(
  identity: Pick<ProfileIdentity, "id" | "username" | "fullName">
): string {
  return identity.username
    ? `@${identity.username}`
    : (identity.fullName ?? shortCreatorId(identity.id))
}

export type ProfileContext = {
  identity: ProfileIdentity
  /** Agents publiés par la personne (vide si elle n'en a pas). */
  agents: Agent[]
}

/**
 * Identité et agents d'une personne. cache() : generateMetadata et la page partagent les mêmes
 * appels.
 */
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
