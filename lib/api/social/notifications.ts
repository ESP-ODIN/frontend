// Mock : notifications générées à partir du catalogue et des posts de la
// personne, en attendant GET /notifications. Les cibles (posts, agents) sont de
// vrais identifiants, pour que chaque notification mène à une page existante.

import { getMarketplaceAgents } from "@/lib/api/catalog/agents"
import { ApiUnavailableError } from "@/lib/api/http"
import { getUserPosts } from "@/lib/api/social/posts"
import { getDemoPosts } from "@/lib/api/social/demo-posts"
import { collectCreators, creatorDisplayName } from "@/lib/agents/creator"
import { createRandom, hashString } from "@/lib/random"
import type {
  AppNotification,
  NotificationKind,
  NotificationPost,
} from "@/lib/social/notifications"

const HOUR_MS = 60 * 60 * 1000
const COUNT = 14

const KINDS: NotificationKind[] = [
  "like",
  "like",
  "comment",
  "mention",
  "follow",
  "review",
  "version",
]

const EXCERPTS = [
  "Same issue here, pinning the runtime version fixed it for me.",
  "Great write-up, thanks for sharing the config!",
  "Did you try it with the docker runtime?",
  "This saved me an afternoon.",
]

const TITLE_LENGTH = 60

function postTitle(title: string | null | undefined, content: string): string {
  const text = title?.trim() || content.trim().split("\n")[0] || "your post"
  return text.length > TITLE_LENGTH
    ? `${text.slice(0, TITLE_LENGTH - 1)}…`
    : text
}

// Posts de la personne ; ceux de démonstration si l'API social est injoignable,
// car ce sont alors les seuls que la page d'un post sait afficher.
async function getRecipientPosts(
  userId: string,
  token: string
): Promise<NotificationPost[]> {
  try {
    const posts = await getUserPosts(userId, token)
    return posts.map((post) => ({
      id: post.id,
      title: postTitle(post.title, post.content),
    }))
  } catch (error) {
    if (!(error instanceof ApiUnavailableError)) return []
    return getDemoPosts().map((post) => ({
      id: post.id,
      title: postTitle(null, post.content),
    }))
  }
}

export async function getNotifications(
  userId: string,
  token: string
): Promise<AppNotification[]> {
  const [agents, posts] = await Promise.all([
    getMarketplaceAgents().catch(() => []),
    getRecipientPosts(userId, token),
  ])
  const creators = collectCreators(agents).filter(({ id }) => id !== userId)
  if (creators.length === 0) return []
  const mine = agents.filter((agent) => agent.creator_id === userId)
  const others = agents.filter(
    (agent) => agent.creator_id !== userId && agent.version
  )
  const kinds = KINDS.filter((kind) => {
    if (kind === "review") return mine.length > 0
    if (kind === "version") return others.length > 0
    if (kind === "follow") return true
    return posts.length > 0
  })

  const random = createRandom(hashString(userId))
  const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)]
  const hourNow = Math.floor(Date.now() / HOUR_MS) * HOUR_MS
  let age = 0

  return Array.from({ length: COUNT }, (_, i): AppNotification => {
    age += Math.round(1 + random() * 14)
    const kind = pick(kinds)
    const versionAgent = kind === "version" ? pick(others) : undefined
    const actor =
      (versionAgent &&
        creators.find(({ id }) => id === versionAgent.creator_id)) ||
      pick(creators)
    const base = {
      id: `notification-${i}`,
      actor: { id: actor.id, label: actor.name || creatorDisplayName(actor) },
      createdAt: new Date(hourNow - age * HOUR_MS).toISOString(),
    }
    const comment = () => ({ id: `mock-${i}`, excerpt: pick(EXCERPTS) })

    switch (kind) {
      case "like":
        return { ...base, kind, post: pick(posts) }
      case "comment":
        return { ...base, kind, post: pick(posts), comment: comment() }
      case "mention": {
        const inComment = random() < 0.5 ? comment() : undefined
        return {
          ...base,
          kind,
          post: pick(posts),
          comment: inComment,
          excerpt: inComment?.excerpt ?? pick(EXCERPTS),
        }
      }
      case "follow":
        return { ...base, kind }
      case "review": {
        const agent = pick(mine)
        return {
          ...base,
          kind,
          agent: { id: agent.id, name: agent.name },
          review: {
            id: `mock-${i}`,
            rating: 3 + Math.floor(random() * 3),
            excerpt: pick(EXCERPTS),
          },
        }
      }
      case "version": {
        const agent = versionAgent ?? pick(others)
        return {
          ...base,
          kind,
          agent: { id: agent.id, name: agent.name },
          version: agent.version ?? "",
        }
      }
    }
  })
}
