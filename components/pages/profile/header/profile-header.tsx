// En-tête d'un profil : identité, compteurs, GitHub et bio.

import type { ReactNode } from "react"
import { CalendarDays } from "lucide-react"

import { identityTitle } from "@/lib/profiles/identity"
import type { UserProfileData } from "@/lib/profiles/user-profile"
import { API_GAPS } from "@/lib/api/gaps"
import { formatCompactCount } from "@/lib/format/count"

import { UserAvatar } from "@/components/shared/social/user-avatar"
import { ScrollReveal } from "@/components/shared/motion/scroll-reveal"
import { DevMark } from "@/components/dev/dev-mark"
import { FollowListCounter } from "@/components/pages/profile/header/follow-list"
import { InlineProfileField } from "@/components/pages/profile/header/inline-profile-field"

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

type ProfileHeaderProps = {
  profile: UserProfileData
  actions?: ReactNode
  visitorView?: boolean
}

function firstPublishedAt(profile: UserProfileData): string | undefined {
  return profile.agents
    .map((agent) => agent.created_at)
    .filter((date): date is string => !!date)
    .sort()[0]
}

export function ProfileHeader({
  profile,
  actions,
  visitorView = false,
}: ProfileHeaderProps) {
  const { identity, posts } = profile
  const title = identity.fullName ?? identityTitle(identity)
  const handle =
    identity.fullName && identity.username ? `@${identity.username}` : undefined
  const publishingSince = firstPublishedAt(profile)
  const installs = profile.agents.reduce(
    (sum, agent) => sum + agent.downloads_count,
    0
  )

  return (
    <ScrollReveal className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:text-left">
        <UserAvatar
          seed={identity.id}
          label={title}
          imageUrl={identity.avatarUrl}
          size="xl"
        />

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h1 className="flex items-center justify-center gap-2 font-heading text-2xl font-bold text-foreground sm:justify-start sm:text-3xl">
                <span className="truncate">{title}</span>
                {!identity.known && (
                  <DevMark kind="missing" note={API_GAPS.social.profile} />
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
            <div className="flex flex-col items-center sm:items-start">
              <span className="font-mono text-lg font-bold text-foreground tabular-nums">
                {posts.status === "ok" ? posts.posts.length : "—"}
              </span>
              <span className="text-xs text-muted-foreground">Posts</span>
            </div>
            {profile.agents.length > 0 && (
              <div
                className="flex flex-col items-center sm:items-start"
                title={`${installs.toLocaleString("en-US")} installs across ${profile.agents.length} agent${profile.agents.length === 1 ? "" : "s"}`}
              >
                <span className="font-mono text-lg font-bold text-foreground tabular-nums">
                  {formatCompactCount(installs)}
                </span>
                <span className="text-xs text-muted-foreground">Installs</span>
              </div>
            )}
            <FollowListCounter
              kind="followers"
              userId={identity.id}
              viewerId={identity.viewerId}
            />
            <FollowListCounter
              kind="following"
              userId={identity.id}
              viewerId={identity.viewerId}
            />
            <InlineProfileField
              field="githubUrl"
              value={identity.githubUrl}
              isMe={identity.isMe && !visitorView}
              editable={identity.editable}
            />
          </div>

          <InlineProfileField
            field="bio"
            value={identity.bio}
            isMe={identity.isMe && !visitorView}
            editable={identity.editable}
            className="max-w-2xl"
          />

          {(identity.joinedAt || publishingSince) && (
            <p className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground sm:justify-start">
              <CalendarDays
                aria-hidden
                className="size-4 text-primary opacity-80"
              />
              {identity.joinedAt
                ? `Joined ${monthFormatter.format(new Date(identity.joinedAt))}`
                : `Publishing since ${monthFormatter.format(new Date(publishingSince!))}`}
            </p>
          )}
        </div>
      </div>
    </ScrollReveal>
  )
}
