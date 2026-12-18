// Chargement des posts d'une personne pour son profil.

import { getBookmarkedPostIds, getUserPosts } from "@/lib/api/social/posts"
import { ApiUnavailableError } from "@/lib/api/http"
import { getSessionToken } from "@/lib/auth/session"
import { hydratePosts } from "@/lib/social/hydrate"
import type { FeedAuthor, FeedPost } from "@/lib/social/types"

const MAX_POSTS = 50

export type UserPostsResult =
  | { status: "ok"; posts: FeedPost[]; savedIds: string[] }
  | { status: "signed-out" }
  | { status: "error"; message: string }

export async function loadUserPosts(
  userId: string,
  author: FeedAuthor,
  meId: string | null
): Promise<UserPostsResult> {
  const token = await getSessionToken()
  if (!token) return { status: "signed-out" }

  let apiPosts
  try {
    apiPosts = await getUserPosts(userId, token, MAX_POSTS)
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof ApiUnavailableError
          ? "The community service is unreachable right now."
          : "Unable to load these posts.",
    }
  }

  const [hydrated, savedIds] = await Promise.all([
    hydratePosts(
      apiPosts.map((post) => ({
        post,
        reason: userId === meId ? ("mine" as const) : ("following" as const),
      })),
      token,
      meId ? { id: meId, author } : null
    ),
    getBookmarkedPostIds(token).catch(() => [] as string[]),
  ])

  // L'en-tête du profil connaît déjà la personne : son nom sert pour tous ses posts.
  const posts = hydrated.map((post) => ({ ...post, author }))
  return { status: "ok", posts, savedIds }
}
