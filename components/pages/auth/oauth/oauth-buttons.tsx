// Boutons de connexion avec Google et GitHub.

import { API_GAPS } from "@/lib/api/gaps"
import { oauthStartHref } from "@/lib/navigation/routes"

import { DevMark } from "@/components/dev/dev-mark"
import { GithubIcon, GoogleIcon } from "@/components/shared/display/brand-icons"

const PROVIDERS = [
  { id: "google", label: "Google", icon: GoogleIcon },
  { id: "github", label: "GitHub", icon: GithubIcon },
] as const

type OAuthButtonsProps = {
  next: string
}

export function OAuthButtons({ next }: OAuthButtonsProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex flex-1 flex-col gap-2 sm:flex-row">
        {PROVIDERS.map(({ id, label, icon: Icon }) => (
          <a
            key={id}
            href={oauthStartHref(id, next)}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-input/30 px-3 text-sm font-medium transition-colors outline-none hover:bg-input/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:size-4"
          >
            <Icon />
            {label}
          </a>
        ))}
      </div>
      <DevMark kind="missing" note={API_GAPS.account.oauth} />
    </div>
  )
}
