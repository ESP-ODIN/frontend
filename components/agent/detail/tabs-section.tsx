// Onglets de la fiche agent : Overview, Reviews, Discussions, Changelog.

"use client"

import { useCallback, useRef, useState } from "react"
import { History, type LucideIcon } from "lucide-react"

import type { AgentDetail } from "@/lib/agents/types"
import { cn } from "@/lib/utils"
import { API_GAPS } from "@/lib/api/gaps"

import { AgentDiscussions } from "@/components/agent/detail/discussions"
import { AgentOverview } from "@/components/agent/detail/overview"
import { AgentReviews } from "@/components/agent/detail/reviews"
import { useReviewRequest } from "@/components/agent/detail/review-request"
import { IconTile } from "@/components/shared/icon-tile"
import { DevMark } from "@/components/dev/dev-mark"

type AgentTabsSectionProps = {
  agent: AgentDetail
  viewer: { id: string; label: string } | null
}

type UpcomingTab = {
  icon: LucideIcon
  title: string
  description: string
  missing: string
}

type Tab = { id: string; label: string; upcoming?: UpcomingTab }

const tabs: Tab[] = [
  { id: "overview", label: "Overview" },
  { id: "reviews", label: "Reviews" },
  { id: "discussions", label: "Discussions" },
  {
    id: "changelog",
    label: "Changelog",
    upcoming: {
      icon: History,
      title: "Version history is on its way",
      description:
        "Every release of this agent, with its changelog and what changed between versions.",
      missing: API_GAPS.catalog.changelog,
    },
  },
]

function UpcomingPanel({ upcoming }: { upcoming: UpcomingTab }) {
  return (
    <div className="relative flex animate-in flex-col items-center gap-4 overflow-hidden rounded-2xl border border-dashed border-border/70 bg-gradient-to-b from-primary/5 to-transparent px-6 py-14 text-center duration-500 fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none">
      <span className="relative flex">
        <span
          aria-hidden
          className="fx-pulse-ring absolute inset-0 rounded-xl bg-primary/20"
        />
        <IconTile icon={upcoming.icon} className="relative" />
      </span>
      <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3 py-1 font-mono text-[11px] tracking-wider text-primary uppercase">
        <span className="fx-live-dot size-1.5 rounded-full bg-primary" />
        In progress
      </span>
      <h3 className="text-xl font-bold text-foreground">
        {upcoming.title} <DevMark kind="missing" note={upcoming.missing} />
      </h3>
      <p className="max-w-md text-muted-foreground">{upcoming.description}</p>
    </div>
  )
}

export function AgentTabsSection({ agent, viewer }: AgentTabsSectionProps) {
  const [activeId, setActiveId] = useState(tabs[0].id)
  const [requestedRating, setRequestedRating] = useState<{
    rating: number
    at: number
  } | null>(null)
  const sectionRef = useRef<HTMLDivElement>(null)
  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0]

  useReviewRequest(
    agent.id,
    useCallback((rating: number) => {
      setActiveId("reviews")
      setRequestedRating({ rating, at: Date.now() })
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, [])
  )

  return (
    <div ref={sectionRef} className="flex scroll-mt-28 flex-col gap-8">
      <div className="relative">
        <div className="flex [scrollbar-width:none] gap-6 overflow-x-auto border-b border-border/60 [&::-webkit-scrollbar]:hidden">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveId(tab.id)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 border-b-2 pb-3 text-sm font-medium whitespace-nowrap transition-colors",
                activeId === tab.id
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
              {tab.upcoming && (
                <span className="rounded-full bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] leading-none text-primary">
                  soon
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background to-transparent sm:hidden" />
      </div>

      {active.upcoming ? (
        <UpcomingPanel key={active.id} upcoming={active.upcoming} />
      ) : active.id === "reviews" ? (
        <AgentReviews
          agentId={agent.id}
          viewer={viewer}
          requestedRating={requestedRating}
        />
      ) : active.id === "discussions" ? (
        <AgentDiscussions agent={agent} viewerId={viewer?.id ?? null} />
      ) : (
        <AgentOverview agent={agent} />
      )}
    </div>
  )
}
