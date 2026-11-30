import {
  Flame,
  Heart,
  MessageSquare,
  Rocket,
  Sparkles,
  Trophy,
  type LucideIcon,
} from "lucide-react"

/** Profil social public d'une personne. */
export function userHref(userId: string): string {
  return `/users/${encodeURIComponent(userId)}`
}

/** Activité d'une personne, d'où sont tirés ses badges. */
export type UserActivity = {
  agentsCount: number
  installs: number
  /** null quand l'API social n'a pas répondu : les badges de posts ne sont pas évalués. */
  postsCount: number | null
  likesReceived: number | null
}

export type CommunityBadge = {
  id: string
  label: string
  description: string
  icon: LucideIcon
}

type BadgeRule = CommunityBadge & {
  earned: (activity: UserActivity) => boolean
}

export const BADGES_NOTE =
  "badges: no badge API, they are computed in the front from agents, installs and posts"

/**
 * Règles des badges communautaires, dans l'ordre d'affichage. Calculées côté front tant que l'API
 * n'en fournit pas : pour en ajouter un, il suffit d'ajouter une règle ici.
 */
const BADGE_RULES: BadgeRule[] = [
  {
    id: "first-agent",
    label: "Builder",
    description: "Published a first agent on the marketplace",
    icon: Rocket,
    earned: (a) => a.agentsCount >= 1,
  },
  {
    id: "prolific",
    label: "Prolific",
    description: "Published 5 agents or more",
    icon: Sparkles,
    earned: (a) => a.agentsCount >= 5,
  },
  {
    id: "popular",
    label: "Popular",
    description: "Agents installed 1,000 times or more",
    icon: Trophy,
    earned: (a) => a.installs >= 1_000,
  },
  {
    id: "first-post",
    label: "Voice",
    description: "Shared a first post with the community",
    icon: MessageSquare,
    earned: (a) => (a.postsCount ?? 0) >= 1,
  },
  {
    id: "regular",
    label: "Regular",
    description: "Wrote 10 posts or more",
    icon: Flame,
    earned: (a) => (a.postsCount ?? 0) >= 10,
  },
  {
    id: "appreciated",
    label: "Appreciated",
    description: "Received 25 likes or more on posts",
    icon: Heart,
    earned: (a) => (a.likesReceived ?? 0) >= 25,
  },
]

export function earnedBadges(activity: UserActivity): CommunityBadge[] {
  return BADGE_RULES.filter((rule) => rule.earned(activity)).map(
    ({ earned: _earned, ...badge }) => badge
  )
}
