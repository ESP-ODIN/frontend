// Posts du service social complétés pour l'affichage : auteur (profil social), likes et nombre de commentaires.

import { getPostComments } from "@/lib/api/social/comments"
import { getPostLikes, type ApiPost } from "@/lib/api/social/posts"
import { resolveAuthors } from "@/lib/profiles/authors"
import type { FeedAuthor, FeedPost, FeedReason } from "@/lib/social/types"

export type SourcedPost = { post: ApiPost; reason: FeedReason }

export async function hydratePosts(
  items: SourcedPost[],
  token: string,
  me: { id: string; author: FeedAuthor } | null
): Promise<FeedPost[]> {
  const [authors, likes, comments] = await Promise.all([
    resolveAuthors(items.map(({ post }) => post.author_id)),
    Promise.allSettled(items.map(({ post }) => getPostLikes(post.id, token))),
    Promise.allSettled(
      items.map(({ post }) => getPostComments(post.id, token))
    ),
  ])

  return items.map(({ post, reason }, i) => {
    const postLikes = likes[i].status === "fulfilled" ? likes[i].value : []
    const postComments =
      comments[i].status === "fulfilled" ? comments[i].value : null
    const author =
      me && post.author_id === me.id && !authors.get(post.author_id)?.known
        ? me.author
        : authors.get(post.author_id)!
    return {
      id: post.id,
      author,
      content: post.content,
      mediaUrl: post.media_url,
      createdAt: post.created_at,
      likeCount: postLikes.length,
      likedByMe: me ? postLikes.some((like) => like.user_id === me.id) : false,
      commentCount: postComments
        ? postComments.reduce(
            (total, comment) => total + 1 + (comment.replies_count ?? 0),
            0
          )
        : undefined,
      reason,
    }
  })
}
