// Compteur Followers ou Following d'un profil, qui ouvre la liste des personnes.

"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Users } from "lucide-react"

import { shortCreatorId } from "@/lib/agents/creator"
import { API_GAPS } from "@/lib/api/gaps"
import {
  getFollowers,
  getFollowing,
  onFollowsChange,
} from "@/lib/api/social/follows"
import { formatCompactCount } from "@/lib/format/count"
import { userHref } from "@/lib/navigation/routes"
import { usePeople } from "@/hooks/use-people"

import { FollowButton } from "@/components/shared/social/follow-button"
import { UserAvatar } from "@/components/shared/social/user-avatar"
import { DevMark } from "@/components/dev/dev-mark"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"

type FollowListKind = "followers" | "following"

const LABELS: Record<FollowListKind, string> = {
  followers: "Followers",
  following: "Following",
}

const EMPTY: Record<FollowListKind, string> = {
  followers: "No followers yet.",
  following: "Not following anyone yet.",
}

type FollowListCounterProps = {
  kind: FollowListKind
  userId: string
  viewerId: string | null
}

export function FollowListCounter({
  kind,
  userId,
  viewerId,
}: FollowListCounterProps) {
  const [ids, setIds] = useState<string[] | null>(null)
  const [open, setOpen] = useState(false)
  const people = usePeople()

  useEffect(() => {
    const load = kind === "followers" ? getFollowers : getFollowing
    const refresh = () => void load(userId, viewerId).then(setIds)
    refresh()
    return onFollowsChange(refresh)
  }, [kind, userId, viewerId])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex flex-col items-center rounded-lg transition-opacity hover:opacity-80 sm:items-start"
      >
        <span className="flex items-center gap-1.5 font-mono text-lg font-bold text-foreground tabular-nums">
          {ids === null ? "·" : formatCompactCount(ids.length)}
          <DevMark kind="mock" note={API_GAPS.social.follows} />
        </span>
        <span className="text-xs text-muted-foreground underline-offset-2 hover:underline">
          {LABELS[kind]}
        </span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-4">
          <DialogTitle>{LABELS[kind]}</DialogTitle>
          {ids?.length ? (
            <ul className="-mx-2 flex max-h-96 flex-col overflow-y-auto">
              {ids.map((id) => {
                const person = people.byId.get(id)
                const label =
                  person?.name ||
                  (person?.username
                    ? `@${person.username}`
                    : shortCreatorId(id))
                return (
                  <li
                    key={id}
                    className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-muted/10"
                  >
                    <Link
                      href={userHref(id)}
                      onClick={() => setOpen(false)}
                      className="flex min-w-0 flex-1 items-center gap-3"
                    >
                      <UserAvatar seed={id} label={label} />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate font-medium text-foreground">
                          {label}
                        </span>
                        {person?.username && person.name && (
                          <span className="truncate font-mono text-xs text-muted-foreground">
                            @{person.username}
                          </span>
                        )}
                      </span>
                    </Link>
                    {id !== viewerId && (
                      <FollowButton
                        userId={id}
                        isLoggedIn={viewerId !== null}
                        size="compact"
                      />
                    )}
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <Users className="size-6 text-muted-foreground" />
              <p className="text-muted-foreground">{EMPTY[kind]}</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
