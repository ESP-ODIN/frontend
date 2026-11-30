"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Plus } from "lucide-react"

import { getProfileValues, PROFILE_NOTES } from "@/lib/api/profile"
import { ACCOUNT_ROUTES } from "@/lib/navigation/account-routes"
import { DevMark } from "@/components/dev/dev-mark"

type GithubLinkProps = {
  /** Lien renvoyé par l'API, s'il y en a un. */
  url?: string
  /** Son propre profil : on retombe sur le lien saisi dans les réglages, ou on invite à l'ajouter. */
  isMe: boolean
}

export function GithubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={className}
      fill="currentColor"
    >
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  )
}

/** Lien GitHub d'un créateur : affiché tel quel, ou invitation à l'ajouter sur son propre profil. */
export function GithubLink({ url, isMe }: GithubLinkProps) {
  const [localUrl, setLocalUrl] = useState<string | undefined>()

  useEffect(() => {
    if (url || !isMe) return
    getProfileValues({ source: "jwt" }).then((values) =>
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
          {href.replace(/^https:\/\/github\.com\//, "")}
        </a>
        {!url && <DevMark kind="mock" note={PROFILE_NOTES.github} />}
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
