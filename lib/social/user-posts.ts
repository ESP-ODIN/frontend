// Chargement des posts d'une personne pour son profil.

import { getPostLikes, getUserPosts } from "@/lib/api/social/posts"
import { ApiUnavailableError } from "@/lib/api/http"
import { getSessionToken } from "@/lib/auth/session"
import type { FeedAuthor, FeedPost } from "@/lib/social/types"
import { getAgentIndex, toPostFields } from "@/lib/social/post-fields"

const MAX_POSTS = 50

export type UserPostsResult =
  | { status: "ok"; posts: FeedPost[] }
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
    apiPosts = (await getUserPosts(userId, token)).slice(0, MAX_POSTS)
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof ApiUnavailableError
          ? "The community service is unreachable right now."
          : "Unable to load these posts.",
    }
  }

  const [likes, agentIndex] = await Promise.all([
    Promise.allSettled(apiPosts.map((post) => getPostLikes(post.id, token))),
    getAgentIndex(),
  ])
  const posts: FeedPost[] = apiPosts.map((post, i) => {
    const result = likes[i]
    const postLikes = result.status === "fulfilled" ? result.value : []
    return {
      id: post.id,
      author,
      content: post.content,
      fields: toPostFields(post, agentIndex),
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
  }
}
