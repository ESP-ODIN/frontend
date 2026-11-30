import Link from "next/link"
import { LayoutDashboard, UserRound } from "lucide-react"

import { cn } from "@/lib/utils"
import { ACCOUNT_ROUTES } from "@/lib/navigation/account-routes"

const SPACES = [
  {
    id: "social",
    label: "Social profile",
    href: ACCOUNT_ROUTES.profile,
    icon: UserRound,
  },
  {
    id: "creator",
    label: "Creator dashboard",
    href: ACCOUNT_ROUTES.dashboard,
    icon: LayoutDashboard,
  },
] as const

type ProfileSwitchProps = {
  current: (typeof SPACES)[number]["id"]
  className?: string
}

/** Bascule, depuis son profil, entre son profil social et son dashboard créateur. */
export function ProfileSwitch({ current, className }: ProfileSwitchProps) {
  return (
    <nav
      aria-label="My spaces"
      className={cn("flex justify-center", className)}
    >
      <div className="inline-flex gap-1 rounded-xl border border-muted/40 p-1">
        {SPACES.map((space) => {
          const active = space.id === current
          return (
            <Link
              key={space.id}
              href={space.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                active
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <space.icon aria-hidden className="size-4" />
              {space.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
