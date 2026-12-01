// Mock : notifications générées à partir du catalogue, en attendant GET /notifications.

import { getMarketplaceAgents } from "@/lib/api/catalog/agents"
import { collectCreators, creatorDisplayName } from "@/lib/agents/creator"
import { createRandom, hashString } from "@/lib/random"
import type {
  AppNotification,
  NotificationKind,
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

export async function getNotifications(
  userId: string
): Promise<AppNotification[]> {
  const agents = await getMarketplaceAgents().catch(() => [])
  const creators = collectCreators(agents).filter(({ id }) => id !== userId)
  if (creators.length === 0) return []
  const mine = agents.filter((agent) => agent.creator_id === userId)
  const others = agents.filter((agent) => agent.creator_id !== userId)
  const kinds = KINDS.filter(
    (kind) =>
      (kind !== "review" || mine.length > 0) &&
      (kind !== "version" || others.length > 0)
  )

  const random = createRandom(hashString(userId))
  const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)]
  const hourNow = Math.floor(Date.now() / HOUR_MS) * HOUR_MS
  let age = 0

  return Array.from({ length: COUNT }, (_, i) => {
    age += Math.round(1 + random() * 14)
    const kind = pick(kinds)
    const agent = kind === "review" ? pick(mine) : pick(others)
    const actor =
      kind === "version"
        ? (creators.find(({ id }) => id === agent.creator_id) ?? pick(creators))
        : pick(creators)
    return {
      id: `notification-${i}`,
      kind,
      actor: { id: actor.id, label: actor.name || creatorDisplayName(actor) },
      agent:
        kind === "review" || kind === "version"
          ? { id: agent.id, name: agent.name }
          : undefined,
      rating: kind === "review" ? 3 + Math.floor(random() * 3) : undefined,
      excerpt:
        kind === "comment" || kind === "mention" || kind === "review"
          ? pick(EXCERPTS)
          : undefined,
      createdAt: new Date(hourNow - age * HOUR_MS).toISOString(),
    }
  })
}
