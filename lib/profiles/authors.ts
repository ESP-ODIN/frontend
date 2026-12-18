// Auteurs des posts, commentaires et avis : nom et pseudo lus dans le profil social de chacun.

import { shortCreatorId } from "@/lib/agents/creator"
import {
  getPublicProfiles,
  type SocialProfile,
} from "@/lib/api/social/profiles"
import type { FeedAuthor } from "@/lib/social/types"

export function profileAuthor(id: string, profile?: SocialProfile): FeedAuthor {
  if (!profile) return { id, label: shortCreatorId(id), known: false }
  return {
    id,
    label: profile.displayName || `@${profile.username}`,
    handle: profile.username,
    avatarUrl: profile.avatarUrl,
    known: true,
  }
}

export async function resolveAuthors(
  ids: string[]
): Promise<Map<string, FeedAuthor>> {
  const unique = [...new Set(ids)]
  const profiles = await getPublicProfiles(unique).catch(
    () => new Map<string, SocialProfile>()
  )
  return new Map(unique.map((id) => [id, profileAuthor(id, profiles.get(id))]))
}
