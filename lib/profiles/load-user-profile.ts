import type { Agent } from "@/lib/agents/types"
import { getMarketplaceAgents } from "@/lib/api/agents"
import { parsePost, toTag } from "@/lib/social/content"
import { loadUserPosts, type UserPostsResult } from "@/lib/social/user-posts"
import type { FeedAuthor } from "@/lib/social/types"
import {
  getProfileContext,
  identityTitle,
  type ProfileIdentity,
} from "@/lib/profiles/identity"
import { earnedBadges, type CommunityBadge } from "@/lib/profiles/user"

export type UserProfileData = {
  identity: ProfileIdentity
  /** Agents publiés : le profil affiche un lien vers sa page créateur s'il y en a. */
  agentsCount: number
  installs: number
  posts: UserPostsResult
  badges: CommunityBadge[]
  /** Agents du catalogue cités en hashtag dans ses posts (liens « re: agent » des cartes). */
  mentionedAgents: Agent[]
}

function toAuthor(identity: ProfileIdentity): FeedAuthor {
  return {
    id: identity.id,
    label: identity.fullName ?? identityTitle(identity),
    handle: identity.username,
    known: identity.known,
  }
}

async function findMentionedAgents(posts: UserPostsResult): Promise<Agent[]> {
  if (posts.status !== "ok" || posts.posts.length === 0) return []
  const tags = new Set(
    posts.posts.flatMap((post) => parsePost(post.content).tags)
  )
  if (tags.size === 0) return []
  const catalog = await getMarketplaceAgents().catch(() => [] as Agent[])
  return catalog.filter((agent) => tags.has(toTag(agent.name)))
}

/** Tout ce qu'affiche le profil utilisateur (/profile pour soi, /users/[id] pour les autres). */
export async function loadUserProfile(id: string): Promise<UserProfileData> {
  const { identity, agents } = await getProfileContext(id)
  const posts = await loadUserPosts(id, toAuthor(identity), identity.viewerId)
  const installs = agents.reduce((sum, agent) => sum + agent.downloads_count, 0)

  return {
    identity,
    agentsCount: agents.length,
    installs,
    posts,
    badges: earnedBadges({
      agentsCount: agents.length,
      installs,
      postsCount: posts.status === "ok" ? posts.posts.length : null,
      likesReceived: posts.status === "ok" ? posts.likesReceived : null,
    }),
    mentionedAgents: await findMentionedAgents(posts),
  }
}
