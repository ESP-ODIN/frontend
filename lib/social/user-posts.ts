import { cookies } from "next/headers"

import {
  getPostLikes,
  getUserPosts,
  SocialUnavailableError,
} from "@/lib/api/social"
import { SESSION_COOKIE } from "@/lib/auth/constants"
import type { FeedAuthor, FeedPost } from "@/lib/social/types"

/** Garde-fou : un appel GET /posts/{id}/likes par post. */
const MAX_POSTS = 50

export type UserPostsResult =
  | { status: "ok"; posts: FeedPost[]; likesReceived: number }
  /** L'API social demande une session, même pour lire. */
  | { status: "signed-out" }
  | { status: "error"; message: string }

/**
 * Historique des posts d'une personne (GET /users/{id}/posts), avec les likes de chacun, pour son
 * profil. `meId` : compte connecté, pour savoir quels posts il a likés.
 */
export async function loadUserPosts(
  userId: string,
  author: FeedAuthor,
  meId: string | null
): Promise<UserPostsResult> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return { status: "signed-out" }

  let apiPosts
  try {
    apiPosts = (await getUserPosts(userId, token)).slice(0, MAX_POSTS)
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof SocialUnavailableError
          ? "The community service is unreachable right now."
          : "Unable to load these posts.",
    }
  }

  const likes = await Promise.allSettled(
    apiPosts.map((post) => getPostLikes(post.id, token))
  )
  const posts: FeedPost[] = apiPosts.map((post, i) => {
    const result = likes[i]
    const postLikes = result.status === "fulfilled" ? result.value : []
    return {
      id: post.id,
      author,
      content: post.content,
      mediaUrl: post.media_url,
      createdAt: post.created_at,
      likeCount: postLikes.length,
      likedByMe: postLikes.some((like) => like.user_id === meId),
      reason: author.id === meId ? "mine" : "following",
    }
  })

  return {
    status: "ok",
    posts,
    likesReceived: posts.reduce((sum, post) => sum + post.likeCount, 0),
  }
}
