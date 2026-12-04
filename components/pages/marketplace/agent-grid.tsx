// Grille des agents de la marketplace.

"use client"

import { useEffect, useState } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { AgentCard } from "@/components/shared/agent/agent-card"
import { ScrollReveal } from "@/components/shared/motion/scroll-reveal"

type AgentGridProps = {
  agents: Agent[]
  className?: string
  pageSize?: number
}

export function AgentGrid({ agents, className, pageSize = 9 }: AgentGridProps) {
  const [page, setPage] = useState(1)
  const pageCount = Math.max(1, Math.ceil(agents.length / pageSize))
  const pageAgents = agents.slice((page - 1) * pageSize, page * pageSize)

  useEffect(() => {
    setPage((current) => Math.min(current, pageCount))
  }, [pageCount])

  if (agents.length === 0) {
    return (
      <div
        className={cn(
          className,
          "flex flex-col items-center gap-2 rounded-xl border border-dashed border-border/60 py-16 text-center"
        )}
      >
        <p className="font-medium text-foreground">
          No agent matches your search.
        </p>
        <p className="text-sm text-muted-foreground">
          Try other keywords or remove a few filters.
        </p>
      </div>
    )
  }

  return (
    <div className={cn(className, "flex flex-col gap-8")}>
      <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {pageAgents.map((agent, i) => (
          <ScrollReveal
            key={agent.id}
            delay={(i % pageSize) * 40}
            className="h-full"
          >
            <AgentCard agent={agent} />
          </ScrollReveal>
        ))}
      </div>

      {pageCount > 1 && (
        // Les flèches inutiles sont masquées mais gardent leur place, pour que
        // « Page x of y » ne bouge pas d'une page à l'autre.
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            icon={ArrowLeft}
            iconPosition="left"
            className={cn("rounded-full", page <= 1 && "invisible")}
            disabled={page <= 1}
            aria-hidden={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Prev
          </Button>
          <p className="font-mono text-sm text-muted-foreground">
            Page {page} of {pageCount}
          </p>
          <Button
            variant="outline"
            icon={ArrowRight}
            iconPosition="right"
            className={cn("rounded-full", page >= pageCount && "invisible")}
            disabled={page >= pageCount}
            aria-hidden={page >= pageCount}
            onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
