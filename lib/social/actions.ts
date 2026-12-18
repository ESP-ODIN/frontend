// Actions serveur du feed : chargement, post seul, publication, suppression, likes, favoris et signalements.

"use server"

import {
  bookmarkPost,
  createPost,
  deletePost,
  getBookmarkedPostIds,
  getPost,
  getUserPosts,
  likePost,
  reportPost,
  unbookmarkPost,
  unlikePost,
  type ApiPost,
} from "@/lib/api/social/posts"
import { getMarketplaceAgents } from "@/lib/api/catalog/agents"
import { getDemoPosts } from "@/lib/api/social/demo-posts"
import { ApiError, ApiUnavailableError, isApiError } from "@/lib/api/http"
import {
  collectCreators,
  shortCreatorId,
  type Creator,
} from "@/lib/agents/creator"
import { accountDisplay, getCurrentUser } from "@/lib/auth/current-user"
import { getSessionToken } from "@/lib/auth/session"
import { isMediaUrlValid, MAX_POST_LENGTH, toTag } from "@/lib/social/content"
import type {
  FeedAuthor,
  FeedPost,
  FeedReason,
  FeedResult,
  PostDraft,
  ReportReason,
  SocialResult,
} from "@/lib/social/types"
import { toPostContent } from "@/lib/social/post-fields"
import { hydratePosts, type SourcedPost } from "@/lib/social/hydrate"
import { parseFeedPost } from "@/lib/social/feed"

const MAX_FOLLOWED = 30
const MAX_RECOMMENDED = 8
const MAX_POSTS = 60
const MAX_SAVED_EXTRA = 20
const MAX_DISCUSSION_SOURCES = 30
// Posts lus par personne pour construire le fil.
const POSTS_PER_SOURCE = 30

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiUnavailableError)
    return "The community service is unreachable right now."
  if (error instanceof ApiError) {
    if (error.status === 401)
      return "Your session has expired. Please sign in again."
    if (error.status === 403) return "You can't do that on this post."
    if (error.status === 404) return "This post doesn't exist anymore."
    if (error.status === 409) return "You already did that on this post."
    if (error.status === 413) return "This post is too long."
  }
  return fallback
}

type Me = { id: string; author: FeedAuthor }

async function getMe(): Promise<Me | null> {
  const user = await getCurrentUser()
  if (!user) return null
  const display = accountDisplay(user)
  return {
    id: user.id,
    author: {
      id: user.id,
      label:
        display.title === "My account"
          ? shortCreatorId(user.id)
          : display.title,
      handle: user.username,
      avatarUrl: user.avatarUrl,
      known: Boolean(user.username || user.displayName || user.firstName),
    },
  }
}

type Source = { id: string; reason: FeedReason }

async function getCatalogCreators(): Promise<Creator[]> {
  return getMarketplaceAgents()
    .then(collectCreators)
    .catch(() => [] as Creator[])
}

async function demoResult(
  me: Me,
  keep: (post: FeedPost) => boolean
): Promise<FeedResult> {
  const agentNames = await getMarketplaceAgents()
    .then((agents) => agents.map((agent) => agent.name))
    .catch(() => [])
  return {
    source: "demo",
    posts: getDemoPosts(agentNames).filter(keep),
    meId: me.id,
    savedIds: [],
    notice: "The community service is unreachable: showing demo posts.",
  }
}

// Le service social n'a pas de fil global : le fil est fait des posts de chaque personne connue.
async function buildTimeline(
  me: Me,
  token: string,
  sources: Source[],
  keep: (post: FeedPost) => boolean = () => true
): Promise<FeedResult> {
  const [results, savedIds] = await Promise.all([
    Promise.allSettled(
      sources.map(({ id }) => getUserPosts(id, token, POSTS_PER_SOURCE))
    ),
    getBookmarkedPostIds(token).catch(() => [] as string[]),
  ])

  if (results.every((result) => result.status === "rejected")) {
    const reason = (results[0] as PromiseRejectedResult).reason
    if (reason instanceof ApiUnavailableError) return demoResult(me, keep)
    return {
      source: "api",
      posts: [],
      meId: me.id,
      savedIds,
      notice: errorMessage(reason, "Unable to load the feed."),
    }
  }

  const seen = new Set<string>()
  const sourced: SourcedPost[] = results
    .flatMap((result, i) =>
      result.status === "fulfilled"
        ? result.value.map((post) => ({ post, reason: sources[i].reason }))
        : []
    )
    .filter(({ post }) => !seen.has(post.id) && Boolean(seen.add(post.id)))
    .sort((a, b) => b.post.created_at.localeCompare(a.post.created_at))
    .slice(0, MAX_POSTS)

  // Posts enregistrés venant de personnes hors du fil : chargés un par un.
  const missing = savedIds
    .filter((id) => !seen.has(id))
    .slice(0, MAX_SAVED_EXTRA)
  const extra = await Promise.allSettled(
    missing.map((id) => getPost(id, token))
  )
  for (const result of extra)
    if (result.status === "fulfilled")
      sourced.push({ post: result.value, reason: "saved" })

  const posts = (await hydratePosts(sourced, token, me)).filter(keep)
  return { source: "api", posts, meId: me.id, savedIds }
}

export async function loadFeedAction(
  followedIds: string[]
): Promise<FeedResult> {
  const [token, me] = await Promise.all([getSessionToken(), getMe()])
  if (!token || !me)
    return { source: "signed-out", posts: [], meId: null, savedIds: [] }

  const creators = await getCatalogCreators()
  const followed = [...new Set(followedIds)]
    .filter((id) => id !== me.id)
    .slice(0, MAX_FOLLOWED)
  const followedSet = new Set(followed)
  const recommended = creators
    .filter((creator) => creator.id !== me.id && !followedSet.has(creator.id))
    .sort((a, b) => b.installs - a.installs || b.agentCount - a.agentCount)
    .slice(0, MAX_RECOMMENDED)

  return buildTimeline(me, token, [
    { id: me.id, reason: "mine" },
    ...followed.map((id) => ({ id, reason: "following" as const })),
    ...recommended.map(({ id }) => ({ id, reason: "recommended" as const })),
  ])
}

export async function loadAgentDiscussionsAction(
  agentName: string,
  followedIds: string[]
): Promise<FeedResult> {
  const [token, me] = await Promise.all([getSessionToken(), getMe()])
  if (!token || !me)
    return { source: "signed-out", posts: [], meId: null, savedIds: [] }

  const creators = await getCatalogCreators()
  const followed = new Set(followedIds)
  const others = [...new Set([...followedIds, ...creators.map(({ id }) => id)])]
    .filter((id) => id !== me.id)
    .slice(0, MAX_DISCUSSION_SOURCES)
  const tag = toTag(agentName)

  return buildTimeline(
    me,
    token,
    [
      { id: me.id, reason: "mine" },
      ...others.map((id) => ({
        id,
        reason: followed.has(id)
          ? ("following" as const)
          : ("recommended" as const),
      })),
    ],
    (post) => parseFeedPost(post).tags.includes(tag)
  )
}

export async function createPostAction(
  input: PostDraft
): Promise<SocialResult<FeedPost>> {
  const body = input.content.trim()
  const mediaUrl = input.mediaUrl?.trim() || undefined
  if (!body) return { ok: false, error: "Write something before posting." }
  if (body.length > MAX_POST_LENGTH)
    return {
      ok: false,
      error: `Posts are limited to ${MAX_POST_LENGTH} characters.`,
    }
  if (mediaUrl && !isMediaUrlValid(mediaUrl))
    return { ok: false, error: "The image link must be an https:// URL." }

  const [token, me] = await Promise.all([getSessionToken(), getMe()])
  if (!token || !me) return { ok: false, error: "Sign in to post." }

  try {
    const post: ApiPost = await createPost(
      {
        content: toPostContent({ ...input, content: body }),
        media_url: mediaUrl,
      },
      token
    )
    return {
      ok: true,
      data: {
        id: post.id,
        author: me.author,
        content: post.content,
        mediaUrl: post.media_url,
        createdAt: post.created_at,
        likeCount: 0,
        likedByMe: false,
        commentCount: 0,
        reason: "mine",
      },
    }
  } catch (error) {
    return {
      ok: false,
      error: errorMessage(error, "Your post couldn't be published."),
    }
  }
}

export async function deletePostAction(
  postId: string
): Promise<SocialResult<null>> {
  const token = await getSessionToken()
  if (!token) return { ok: false, error: "Sign in to delete this post." }
  try {
    await deletePost(postId, token)
    return { ok: true, data: null }
  } catch (error) {
    return {
      ok: false,
      error: errorMessage(error, "This post couldn't be deleted."),
    }
  }
}

export async function setPostLikeAction(
  postId: string,
  liked: boolean
): Promise<SocialResult<null>> {
  const token = await getSessionToken()
  if (!token) return { ok: false, error: "Sign in to like posts." }
  try {
    await (liked ? likePost : unlikePost)(postId, token)
    return { ok: true, data: null }
  } catch (error) {
    if (error instanceof ApiError && error.status === (liked ? 409 : 404)) {
      return { ok: true, data: null }
    }
    return {
      ok: false,
      error: errorMessage(error, "Couldn't update your like."),
    }
  }
}

// Favoris des posts (POST/DELETE /posts/{id}/bookmarks).
export async function setPostSavedAction(
  postId: string,
  saved: boolean
): Promise<SocialResult<null>> {
  const token = await getSessionToken()
  if (!token) return { ok: false, error: "Sign in to save posts." }
  try {
    await (saved ? bookmarkPost : unbookmarkPost)(postId, token)
    return { ok: true, data: null }
  } catch (error) {
    return {
      ok: false,
      error: errorMessage(error, "Couldn't update your saved posts."),
    }
  }
}

export async function loadSavedPostIdsAction(): Promise<string[]> {
  const token = await getSessionToken()
  if (!token) return []
  return getBookmarkedPostIds(token).catch(() => [])
}

export async function reportPostAction(
  postId: string,
  reason: ReportReason,
  details?: string
): Promise<SocialResult<null>> {
  const token = await getSessionToken()
  if (!token) return { ok: false, error: "Sign in to report posts." }
  try {
    await reportPost(postId, reason, details?.trim() || undefined, token)
    return { ok: true, data: null }
  } catch (error) {
    if (isApiError(error, 409))
      return { ok: false, error: "You already reported this post." }
    return {
      ok: false,
      error: errorMessage(error, "The report couldn't be sent."),
    }
  }
}

export async function loadPostAction(
  postId: string
): Promise<SocialResult<{ post: FeedPost; demo: boolean; saved: boolean }>> {
  const [token, me] = await Promise.all([getSessionToken(), getMe()])
  if (!token || !me) return { ok: false, error: "Sign in to read this post." }

  try {
    const [post, savedIds] = await Promise.all([
      getPost(postId, token),
      getBookmarkedPostIds(token).catch(() => [] as string[]),
    ])
    const mine = post.author_id === me.id
    const [hydrated] = await hydratePosts(
      [{ post, reason: mine ? "mine" : "recommended" }],
      token,
      me
    )
    return {
      ok: true,
      data: { demo: false, post: hydrated, saved: savedIds.includes(postId) },
    }
  } catch (error) {
    if (error instanceof ApiUnavailableError) {
      const agentNames = await getMarketplaceAgents()
        .then((agents) => agents.map((agent) => agent.name))
        .catch(() => [])
      const demo = getDemoPosts(agentNames).find(({ id }) => id === postId)
      if (demo)
        return { ok: true, data: { post: demo, demo: true, saved: false } }
    }
    return {
      ok: false,
      error: errorMessage(error, "This post couldn't be loaded."),
    }
  }
}
