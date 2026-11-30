// Mini-profil affiché au survol du nom ou de l'avatar d'une personne.

"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { PreviewCard } from "@base-ui/react/preview-card"
import { Boxes, Download } from "lucide-react"

import { formatCompactCount } from "@/lib/format/count"
import { creatorHref, userHref } from "@/lib/navigation/routes"
import { usePeople } from "@/hooks/use-people"

import { FollowButton } from "@/components/community/follow-button"
import { UserAvatar } from "@/components/community/user-avatar"

type ProfileHoverCardProps = {
  userId: string
  label: string
  handle?: string
  viewerId: string | null
  className?: string
  children: ReactNode
}

export function ProfileHoverCard({
  userId,
  label,
  handle,
  viewerId,
  className,
  children,
}: ProfileHoverCardProps) {
  const person = usePeople().byId.get(userId)

  return (
    <PreviewCard.Root>
      <PreviewCard.Trigger
        delay={400}
        closeDelay={150}
        render={<Link href={userHref(userId)} className={className} />}
      >
        {children}
      </PreviewCard.Trigger>
      <PreviewCard.Portal>
        <PreviewCard.Positioner
          side="bottom"
          align="start"
          sideOffset={8}
          className="z-50"
        >
          <PreviewCard.Popup className="w-72 origin-(--transform-origin) rounded-2xl border border-muted/40 bg-popover p-4 text-popover-foreground shadow-2xl shadow-black/15 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0">
            <div className="flex items-start justify-between gap-3">
              <Link href={userHref(userId)}>
                <UserAvatar seed={userId} label={label} size="lg" />
              </Link>
              {viewerId !== userId && (
                <FollowButton userId={userId} isLoggedIn={viewerId !== null} />
              )}
            </div>
            <Link href={userHref(userId)} className="mt-3 block">
              <p className="truncate font-semibold text-foreground hover:underline">
                {label}
              </p>
              {handle && (
                <p className="truncate font-mono text-sm text-muted-foreground">
                  @{handle}
                </p>
              )}
            </Link>
            {person && (
              <Link
                href={creatorHref(userId)}
                className="mt-3 flex items-center gap-4 rounded-xl bg-muted/10 px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
              >
                <span className="flex items-center gap-1.5">
                  <Boxes className="size-4" />
                  {person.agentCount} agent{person.agentCount === 1 ? "" : "s"}
                </span>
                <span className="flex items-center gap-1.5">
                  <Download className="size-4" />
                  {formatCompactCount(person.installs)} installs
                </span>
              </Link>
            )}
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  )
}
