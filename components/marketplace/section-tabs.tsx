// Bascule Agents / Creators de la marketplace.

import Link from "next/link"
import { Boxes, Users } from "lucide-react"

import { cn } from "@/lib/utils"

const TABS = [
  { id: "agents", label: "Agents", href: "/marketplace", icon: Boxes },
  {
    id: "creators",
    label: "Creators",
    href: "/marketplace/creators",
    icon: Users,
  },
] as const

type MarketplaceTabsProps = {
  current: (typeof TABS)[number]["id"]
  className?: string
}

export function MarketplaceTabs({ current, className }: MarketplaceTabsProps) {
  return (
    <nav
      aria-label="Marketplace sections"
      className={cn("flex justify-center", className)}
    >
      <div className="inline-flex gap-1 rounded-xl border border-muted/40 p-1">
        {TABS.map((tab) => {
          const active = tab.id === current
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                active
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <tab.icon aria-hidden className="size-4" />
              {tab.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
