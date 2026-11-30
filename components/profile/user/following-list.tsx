// Compteur « Following » de mon profil, qui ouvre la liste des personnes que je suis.

"use client"

import { useState } from "react"
import Link from "next/link"
import { Users } from "lucide-react"

import { shortCreatorId } from "@/lib/agents/creator"
import { formatCompactCount } from "@/lib/format/count"
import { userHref } from "@/lib/navigation/routes"
import { useFollowingIds } from "@/hooks/use-follow"
import { usePeople } from "@/hooks/use-people"

import { FollowButton } from "@/components/community/follow-button"
import { UserAvatar } from "@/components/community/user-avatar"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"

export function FollowingCounter() {
  const [open, setOpen] = useState(false)
  const ids = useFollowingIds()
  const people = usePeople()

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex flex-col items-center rounded-lg transition-opacity hover:opacity-80 sm:items-start"
      >
        <span className="font-mono text-lg font-bold text-foreground tabular-nums">
          {ids?.length ?? "·"}
        </span>
        <span className="text-xs text-muted-foreground underline-offset-2 hover:underline">
          Following
        </span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-4">
          <DialogTitle>Following</DialogTitle>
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
                        {person && (
                          <span className="truncate text-xs text-muted-foreground">
                            {person.agentCount} agent
                            {person.agentCount === 1 ? "" : "s"} ·{" "}
                            {formatCompactCount(person.installs)} installs
                          </span>
                        )}
                      </span>
                    </Link>
                    <FollowButton userId={id} isLoggedIn size="compact" />
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <Users className="size-6 text-muted-foreground" />
              <p className="text-muted-foreground">
                You don&apos;t follow anyone yet.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
