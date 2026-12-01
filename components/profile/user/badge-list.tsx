// Badges communautaires d'un profil.

import { type CommunityBadge } from "@/lib/profiles/badges"
import { cn } from "@/lib/utils"
import { API_GAPS } from "@/lib/api/gaps"

import { DevMark } from "@/components/dev/dev-mark"

type BadgeListProps = {
  badges: CommunityBadge[]
  className?: string
}

export function BadgeList({ badges, className }: BadgeListProps) {
  if (badges.length === 0) return null

  return (
    <ul
      aria-label="Badges"
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {badges.map((badge) => (
        <li
          key={badge.id}
          title={badge.description}
          className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-2.5 py-1 text-xs font-medium text-primary"
        >
          <badge.icon aria-hidden className="size-3.5" />
          {badge.label}
          <span className="sr-only">: {badge.description}</span>
        </li>
      ))}
      <li className="flex">
        <DevMark kind="mock" note={API_GAPS.social.badges} />
      </li>
    </ul>
  )
}
