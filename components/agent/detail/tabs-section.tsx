// Onglets de la fiche agent : Overview, Reviews, Discussions, Changelog.

"use client"

import { useCallback, useRef, useState } from "react"

import type { AgentDetail, AgentVersion } from "@/lib/agents/types"
import { cn } from "@/lib/utils"

import { AgentDiscussions } from "@/components/agent/detail/discussions"
import { AgentOverview } from "@/components/agent/detail/overview"
import { AgentReviews } from "@/components/agent/detail/reviews"
import { useReviewRequest } from "@/components/agent/detail/review-request"
import { AgentChangelog } from "@/components/agent/detail/changelog"

type AgentTabsSectionProps = {
  agent: AgentDetail
  versions: AgentVersion[] | null
  viewer: { id: string; label: string } | null
}

type Tab = { id: string; label: string }

const tabs: Tab[] = [
  { id: "overview", label: "Overview" },
  { id: "reviews", label: "Reviews" },
  { id: "discussions", label: "Discussions" },
  { id: "changelog", label: "Changelog" },
]

export function AgentTabsSection({
  agent,
  versions,
  viewer,
}: AgentTabsSectionProps) {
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
            </button>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background to-transparent sm:hidden" />
      </div>

      {active.id === "changelog" ? (
        <AgentChangelog agent={agent} versions={versions} />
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
