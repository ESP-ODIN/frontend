// Jauge « profil complété » de mon profil : ce qu'il reste à faire pour un profil complet.

"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Check, ChevronRight } from "lucide-react"

import {
  getProfileValues,
  onProfileChange,
} from "@/lib/api/auth/account-settings"
import { getFollowingIds, onFollowsChange } from "@/lib/api/social/follows"
import { getPinnedAgentIds, onPinsChange } from "@/lib/api/social/pinned-agents"
import {
  ACCOUNT_ROUTES,
  composePostHref,
  ROUTES,
} from "@/lib/navigation/routes"

type ProfileCompletionProps = {
  userId: string
  bio?: string
  githubUrl?: string
  postsCount: number
}

type Step = { id: string; label: string; done: boolean; href: string }

export function ProfileCompletion({
  userId,
  bio,
  githubUrl,
  postsCount,
}: ProfileCompletionProps) {
  const [state, setState] = useState<{
    bio: boolean
    github: boolean
    pinned: boolean
    following: boolean
  } | null>(null)

  useEffect(() => {
    async function refresh() {
      const [values, pins, following] = await Promise.all([
        getProfileValues(),
        getPinnedAgentIds(userId),
        getFollowingIds(),
      ])
      setState({
        bio: Boolean(bio || values.bio),
        github: Boolean(githubUrl || values.githubUrl),
        pinned: pins.length > 0,
        following: following.length > 0,
      })
    }
    void refresh()
    const unsubscribers = [
      onProfileChange(refresh),
      onPinsChange(refresh),
      onFollowsChange(refresh),
    ]
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe())
  }, [userId, bio, githubUrl])

  if (!state) return null

  const steps: Step[] = [
    {
      id: "bio",
      label: "Write a short bio",
      done: state.bio,
      href: `${ACCOUNT_ROUTES.settings}#profile`,
    },
    {
      id: "github",
      label: "Add your GitHub",
      done: state.github,
      href: `${ACCOUNT_ROUTES.settings}#profile`,
    },
    {
      id: "pinned",
      label: "Pin your favorite agents",
      done: state.pinned,
      href: "#pinned-agents-section",
    },
    {
      id: "following",
      label: "Follow someone",
      done: state.following,
      href: ROUTES.community,
    },
    {
      id: "post",
      label: "Share your first post",
      done: postsCount > 0,
      href: composePostHref(),
    },
  ]
  const doneCount = steps.filter((step) => step.done).length
  if (doneCount === steps.length) return null
  const percent = Math.round((doneCount / steps.length) * 100)

  return (
    <section
      aria-label="Profile completion"
      className="flex flex-col gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold text-foreground">Complete your profile</p>
        <span className="font-mono text-sm text-primary tabular-nums">
          {percent}%
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-primary/15">
        <span
          className="block h-full rounded-full bg-primary transition-[width] duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <ul className="grid gap-1.5 sm:grid-cols-2">
        {steps.map((step) => (
          <li key={step.id}>
            {step.done ? (
              <span className="flex items-center gap-2 px-2 py-1 text-sm text-muted-foreground line-through">
                <Check className="size-4 text-emerald-500" />
                {step.label}
              </span>
            ) : (
              <Link
                href={step.href}
                className="group flex items-center gap-2 rounded-lg px-2 py-1 text-sm text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
              >
                <span className="size-4 rounded-full border border-muted/60" />
                {step.label}
                <ChevronRight className="ml-auto size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
