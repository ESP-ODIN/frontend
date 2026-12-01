// Actions serveur du feed : chargement, post seul, publication, suppression, likes.

"use server"

import {
  createPost,
  deletePost,
  getPost,
  getPostLikes,
  getUserPosts,
  likePost,
  unlikePost,
  type ApiPost,
} from "@/lib/api/social/posts"
import { getMarketplaceAgents } from "@/lib/api/catalog/agents"
import { getDemoPosts } from "@/lib/api/social/demo-posts"
import { ApiError, ApiUnavailableError } from "@/lib/api/http"
import {
  collectCreators,
  creatorDisplayName,
  shortCreatorId,
  type Creator,
} from "@/lib/agents/creator"
import { getCurrentUser } from "@/lib/auth/current-user"
import { getSessionToken } from "@/lib/auth/session"
import { isMediaUrlValid, MAX_POST_LENGTH, toTag } from "@/lib/social/content"
import type {
  FeedAuthor,
  FeedPost,
  FeedReason,
  FeedResult,
  PostDraft,
  SocialResult,
} from "@/lib/social/types"
import {
  getAgentIndex,
  toCreateRequest,
  toPostFields,
  type AgentIndex,
} from "@/lib/social/post-fields"
import { parseFeedPost } from "@/lib/social/feed"

const MAX_FOLLOWED = 30
const MAX_RECOMMENDED = 8
const MAX_POSTS = 60
const MAX_DISCUSSION_SOURCES = 30

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiUnavailableError)
    return "The community service is unreachable right now."
  if (error instanceof ApiError) {
    if (error.status === 401)
      return "Your session has expired. Please sign in again."
    if (error.status === 403) return "You can't do that on this post."
    if (error.status === 404) return "This post doesn't exist anymore."
    if (error.status === 413) return "This post is too long."
  }
  return fallback
}

type Me = { id: string; author: FeedAuthor }

async function getMe(): Promise<Me | null> {
  const user = await getCurrentUser()
  if (!user) return null
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ")
  return {
    id: user.id,
    author: {
      id: user.id,
      label:
        fullName ||
        (user.username
          ? `@${user.username}`
          : (user.email ?? shortCreatorId(user.id))),
      handle: user.username,
      known: Boolean(user.username || fullName),
    },
  }
}

function creatorAuthor(creator: Creator): FeedAuthor {
  return {
    id: creator.id,
    label: creator.name || creatorDisplayName(creator),
    handle: creator.username,
    known: Boolean(creator.username || creator.name),
  }
}

function unknownAuthor(id: string): FeedAuthor {
  return { id, label: shortCreatorId(id), known: false }
}

function toFeedPost(
  post: ApiPost,
  author: FeedAuthor,
  reason: FeedReason,
  agentIndex: AgentIndex
): FeedPost {
  return {
    id: post.id,
    author,
    content: post.content,
    fields: toPostFields(post, agentIndex),
    mediaUrl: post.media_url,
    createdAt: post.created_at,
    likeCount: 0,
    likedByMe: false,
    reason,
  }
}

type Source = { id: string; reason: FeedReason }

async function getCatalogCreators(): Promise<Creator[]> {
  return getMarketplaceAgents()
    .then(collectCreators)
    .catch(() => [] as Creator[])
}

async function buildTimeline(
  me: Me,
  token: string,
  sources: Source[],
  creators: Creator[],
  keep: (post: FeedPost) => boolean = () => true
): Promise<FeedResult> {
  const creatorsById = new Map(creators.map((creator) => [creator.id, creator]))
  const [results, agentIndex] = await Promise.all([
    Promise.allSettled(sources.map(({ id }) => getUserPosts(id, token))),
    getAgentIndex(),
  ])

  if (results.every((result) => result.status === "rejected")) {
    const reason = (results[0] as PromiseRejectedResult).reason
    if (reason instanceof ApiUnavailableError) {
      const agentNames = await getMarketplaceAgents()
        .then((agents) => agents.map((agent) => agent.name))
        .catch(() => [])
      return {
        source: "demo",
        posts: getDemoPosts(agentNames).filter(keep),
        meId: me.id,
        notice: "The community service is unreachable: showing demo posts.",
      }
    }
    return {
      source: "api",
      posts: [],
      meId: me.id,
      notice: errorMessage(reason, "Unable to load the feed."),
    }
  }

  const posts = results
    .flatMap((result, i) => {
      if (result.status === "rejected") return []
      const { id, reason } = sources[i]
      const creator = creatorsById.get(id)
      const author =
        reason === "mine"
          ? me.author
          : creator
            ? creatorAuthor(creator)
            : unknownAuthor(id)
      return result.value.map((post) =>
        toFeedPost(post, author, reason, agentIndex)
      )
    })
    .filter(keep)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, MAX_POSTS)

  const likes = await Promise.allSettled(
    posts.map((post) => getPostLikes(post.id, token))
  )
  likes.forEach((result, i) => {
    if (result.status !== "fulfilled") return
    posts[i].likeCount = result.value.length
    posts[i].likedByMe = result.value.some((like) => like.user_id === me.id)
  })

  return { source: "api", posts, meId: me.id }
}

export async function loadFeedAction(
  followedIds: string[]
): Promise<FeedResult> {
  const [token, me] = await Promise.all([getSessionToken(), getMe()])
  if (!token || !me) return { source: "signed-out", posts: [], meId: null }

  const creators = await getCatalogCreators()
  const followed = [...new Set(followedIds)]
    .filter((id) => id !== me.id)
    .slice(0, MAX_FOLLOWED)
  const followedSet = new Set(followed)
  const recommended = creators
    .filter((creator) => creator.id !== me.id && !followedSet.has(creator.id))
    .sort((a, b) => b.installs - a.installs || b.agentCount - a.agentCount)
    .slice(0, MAX_RECOMMENDED)

  return buildTimeline(
    me,
    token,
    [
      { id: me.id, reason: "mine" },
      ...followed.map((id) => ({ id, reason: "following" as const })),
      ...recommended.map(({ id }) => ({ id, reason: "recommended" as const })),
    ],
    creators
  )
}

export async function loadAgentDiscussionsAction(
  agentName: string,
  followedIds: string[]
): Promise<FeedResult> {
  const [token, me] = await Promise.all([getSessionToken(), getMe()])
  if (!token || !me) return { source: "signed-out", posts: [], meId: null }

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
    creators,
    (post) => parseFeedPost(post).tags.includes(tag)
  )
}

export async function createPostAction(
  input: PostDraft
): Promise<SocialResult<FeedPost>> {
  const content = input.content.trim()
  const mediaUrl = input.mediaUrl?.trim() || undefined
  if (!content) return { ok: false, error: "Write something before posting." }
  if (content.length > MAX_POST_LENGTH)
    return {
      ok: false,
      error: `Posts are limited to ${MAX_POST_LENGTH} characters.`,
    }
  if (mediaUrl && !isMediaUrlValid(mediaUrl))
    return { ok: false, error: "The image link must be an https:// URL." }

  const [token, me] = await Promise.all([getSessionToken(), getMe()])
  if (!token || !me) return { ok: false, error: "Sign in to post." }

  try {
    const agentIndex = await getAgentIndex()
    const post = await createPost(
      toCreateRequest(input, content, agentIndex),
      token
    )
    const created = toFeedPost(post, me.author, "mine", agentIndex)
    return {
      ok: true,
      data: { ...created, fields: created.fields ?? input },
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

export async function loadPostAction(
  postId: string
): Promise<SocialResult<{ post: FeedPost; demo: boolean }>> {
  const [token, me] = await Promise.all([getSessionToken(), getMe()])
  if (!token || !me) return { ok: false, error: "Sign in to read this post." }

  try {
    const [post, likes, creators] = await Promise.all([
      getPost(postId, token),
      getPostLikes(postId, token).catch(() => []),
      getCatalogCreators(),
    ])
    const creator = creators.find(({ id }) => id === post.author_id)
    const mine = post.author_id === me.id
    const author = mine
      ? me.author
      : creator
        ? creatorAuthor(creator)
        : unknownAuthor(post.author_id)
    return {
      ok: true,
      data: {
        demo: false,
        post: {
          ...toFeedPost(
            post,
            author,
            mine ? "mine" : "recommended",
            await getAgentIndex()
          ),
          likeCount: likes.length,
          likedByMe: likes.some((like) => like.user_id === me.id),
        },
      },
    }
  } catch (error) {
    if (error instanceof ApiUnavailableError) {
      const agentNames = await getMarketplaceAgents()
        .then((agents) => agents.map((agent) => agent.name))
        .catch(() => [])
      const demo = getDemoPosts(agentNames).find(({ id }) => id === postId)
      if (demo) return { ok: true, data: { post: demo, demo: true } }
    }
    return {
      ok: false,
      error: errorMessage(error, "This post couldn't be loaded."),
    }
  }
}
