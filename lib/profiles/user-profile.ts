// Données du profil social d'une personne.

import type { Agent } from "@/lib/agents/types"
import { getMarketplaceAgents } from "@/lib/api/catalog/agents"
import { toTag } from "@/lib/social/content"
import { parseFeedPost } from "@/lib/social/feed"
import { loadUserPosts, type UserPostsResult } from "@/lib/social/user-posts"
import type { FeedAuthor } from "@/lib/social/types"
import {
  getProfileContext,
  identityTitle,
  type ProfileIdentity,
} from "@/lib/profiles/identity"

export type UserProfileData = {
  identity: ProfileIdentity
  agents: Agent[]
  posts: UserPostsResult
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
  const tags = new Set(posts.posts.flatMap((post) => parseFeedPost(post).tags))
  if (tags.size === 0) return []
  const catalog = await getMarketplaceAgents().catch(() => [] as Agent[])
  return catalog.filter((agent) => tags.has(toTag(agent.name)))
}

export async function loadUserProfile(id: string): Promise<UserProfileData> {
  const { identity, agents } = await getProfileContext(id)
  const posts = await loadUserPosts(id, toAuthor(identity), identity.viewerId)

  return {
    identity,
    agents,
    posts,
    mentionedAgents: await findMentionedAgents(posts),
  }
}
