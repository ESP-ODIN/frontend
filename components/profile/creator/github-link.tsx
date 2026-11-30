// Lien GitHub d'un créateur.

"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Plus } from "lucide-react"

import { getProfileValues } from "@/lib/api/auth/account-settings"
import { githubLabel } from "@/lib/profiles/github"
import { ACCOUNT_ROUTES } from "@/lib/navigation/routes"
import { API_GAPS } from "@/lib/api/gaps"

import { DevMark } from "@/components/dev/dev-mark"
import { GithubIcon } from "@/components/shared/brand-icons"

type GithubLinkProps = {
  url?: string
  isMe: boolean
}

export function GithubLink({ url, isMe }: GithubLinkProps) {
  const [localUrl, setLocalUrl] = useState<string | undefined>()

  useEffect(() => {
    if (url || !isMe) return
    getProfileValues().then((values) =>
      setLocalUrl(values.githubUrl || undefined)
    )
  }, [url, isMe])

  const href = url ?? localUrl

  if (href) {
    return (
      <span className="inline-flex items-center gap-1.5">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-foreground/80 transition-colors hover:text-primary hover:underline"
        >
          <GithubIcon className="size-4" />
          {githubLabel(href)}
        </a>
        {!url && <DevMark kind="mock" note={API_GAPS.account.github} />}
      </span>
    )
  }

  if (!isMe) return null

  return (
    <Link
      href={ACCOUNT_ROUTES.settings}
      className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-primary"
    >
      <Plus aria-hidden className="size-4" /> Add your GitHub
    </Link>
  )
}
