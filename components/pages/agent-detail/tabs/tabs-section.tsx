// Onglets de la fiche agent : Overview, Reviews, Discussions, Changelog.

"use client"

import { useCallback, useRef, useState, useSyncExternalStore } from "react"

import type { AgentDetail } from "@/lib/agents/types"
import type { AgentReview } from "@/lib/agents/reviews"
import { cn } from "@/lib/utils"
import { AGENT_TABS, type AgentTab } from "@/lib/navigation/routes"

import { AgentDiscussions } from "@/components/pages/agent-detail/tabs/discussions"
import { AgentOverview } from "@/components/pages/agent-detail/tabs/overview"
import { AgentReviews } from "@/components/pages/agent-detail/tabs/reviews"
import { useReviewRequest } from "@/components/pages/agent-detail/review-request"
import { AgentChangelog } from "@/components/pages/agent-detail/tabs/changelog"

type AgentTabsSectionProps = {
  agent: AgentDetail
  viewer: { id: string; label: string } | null
  reviews: AgentReview[] | null
}

type Tab = { id: AgentTab; label: string }

const tabs: Tab[] = [
  { id: "overview", label: "Overview" },
  { id: "reviews", label: "Reviews" },
  { id: "discussions", label: "Discussions" },
  { id: "changelog", label: "Changelog" },
]

// Onglet demandé par l'URL (#reviews, #changelog…), depuis une notification par exemple.
function subscribeToHash(callback: () => void) {
  window.addEventListener("hashchange", callback)
  return () => window.removeEventListener("hashchange", callback)
}

function useHashTab(): AgentTab | null {
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash.slice(1),
    () => ""
  )
  return (AGENT_TABS as readonly string[]).includes(hash)
    ? (hash as AgentTab)
    : null
}

export function AgentTabsSection({
  agent,
  viewer,
  reviews,
}: AgentTabsSectionProps) {
  const hashTab = useHashTab()
  const [chosenId, setActiveId] = useState<AgentTab | null>(null)
  const activeId = chosenId ?? hashTab ?? tabs[0].id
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
    <div ref={sectionRef} className="relative flex scroll-mt-28 flex-col gap-8">
      {/* Ancres des onglets, pour que le navigateur défile jusqu'ici. */}
      {tabs.map((tab) => (
        <span
          key={tab.id}
          id={tab.id}
          aria-hidden
          className="absolute top-0 scroll-mt-28"
        />
      ))}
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
        <AgentChangelog agent={agent} />
      ) : active.id === "reviews" ? (
        <AgentReviews
          agentId={agent.id}
          viewer={viewer}
          initialReviews={reviews}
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
