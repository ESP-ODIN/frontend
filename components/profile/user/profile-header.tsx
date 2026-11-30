import Link from "next/link"
import type { ReactNode } from "react"
import { Boxes, CalendarDays, ChevronRight } from "lucide-react"

import { creatorHref } from "@/lib/agents/creator"
import { CREATOR_FOLLOW_NOTE } from "@/lib/api/creator-follows"
import { PROFILE_NOTES } from "@/lib/api/profile"
import { formatCompactCount } from "@/lib/format/count"
import { identityTitle, type ProfileIdentity } from "@/lib/profiles/identity"
import type { UserProfileData } from "@/lib/profiles/load-user-profile"
import { UserAvatar } from "@/components/community/user-avatar"
import { ScrollReveal } from "@/components/motion/scroll-reveal"
import { DevMark } from "@/components/dev/dev-mark"
import { BadgeList } from "@/components/profile/user/badge-list"
import { FollowingCount } from "@/components/profile/user/following-count"
import { InlineProfileField } from "@/components/profile/user/inline-profile-field"

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

type ProfileHeaderProps = {
  profile: UserProfileData
  /** Boutons à droite : Follow pour les autres, Edit profile pour soi. */
  actions?: ReactNode
}

function Counter({
  value,
  label,
  note,
}: {
  value: ReactNode
  label: string
  note?: string
}) {
  return (
    <div className="flex flex-col items-center sm:items-start">
      <span className="flex items-center gap-1.5 font-mono text-lg font-bold text-foreground tabular-nums">
        {value}
        {note && <DevMark kind="missing" note={note} />}
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  )
}

function followingValue(identity: ProfileIdentity): ReactNode {
  return identity.isMe ? <FollowingCount /> : "—"
}

/**
 * En-tête du profil utilisateur, façon réseau social : identité, compteurs (posts, followers,
 * suivis), badges et, s'il publie des agents, le lien vers sa page créateur.
 */
export function ProfileHeader({ profile, actions }: ProfileHeaderProps) {
  const { identity, posts, badges, agentsCount, installs } = profile
  const title = identity.fullName ?? identityTitle(identity)
  const handle =
    identity.fullName && identity.username ? `@${identity.username}` : undefined

  return (
    <ScrollReveal className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:text-left">
        <UserAvatar seed={identity.id} label={title} size="xl" />

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h1 className="flex items-center justify-center gap-2 font-heading text-2xl font-bold text-foreground sm:justify-start sm:text-3xl">
                <span className="truncate">{title}</span>
                {!identity.known && (
                  <DevMark kind="missing" note={PROFILE_NOTES.identity} />
                )}
              </h1>
              {handle && (
                <p className="font-mono text-sm text-muted-foreground">
                  {handle}
                </p>
              )}
            </div>
            {actions && (
              <div className="flex shrink-0 flex-wrap justify-center gap-2">
                {actions}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 sm:justify-start">
            <Counter
              value={posts.status === "ok" ? posts.posts.length : "—"}
              label="Posts"
            />
            <Counter
              value={
                identity.followersCount !== undefined
                  ? formatCompactCount(identity.followersCount)
                  : "—"
              }
              label="Followers"
              note={
                identity.followersCount === undefined
                  ? CREATOR_FOLLOW_NOTE
                  : undefined
              }
            />
            <Counter
              value={followingValue(identity)}
              label="Following"
              note={identity.isMe ? undefined : CREATOR_FOLLOW_NOTE}
            />
            <InlineProfileField
              field="githubUrl"
              value={identity.githubUrl}
              isMe={identity.isMe}
            />
          </div>

          <InlineProfileField
            field="bio"
            value={identity.bio}
            isMe={identity.isMe}
            className="max-w-2xl"
          />

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground sm:justify-start">
            {identity.joinedAt && (
              <span className="flex items-center gap-1.5">
                <CalendarDays
                  aria-hidden
                  className="size-4 text-primary opacity-80"
                />
                Joined {monthFormatter.format(new Date(identity.joinedAt))}
              </span>
            )}
            {agentsCount > 0 && (
              <Link
                href={creatorHref(identity.id)}
                className="group inline-flex items-center gap-1.5 rounded-full border border-muted/40 px-3 py-1 text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <Boxes aria-hidden className="size-4 text-primary" />
                Creator · {agentsCount} agent{agentsCount === 1 ? "" : "s"} ·{" "}
                {formatCompactCount(installs)} installs
                <ChevronRight
                  aria-hidden
                  className="size-3.5 transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            )}
          </div>

          <BadgeList
            badges={badges}
            className="justify-center sm:justify-start"
          />
        </div>
      </div>
    </ScrollReveal>
  )
}
