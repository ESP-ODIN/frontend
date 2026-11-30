"use client"

import { useMemo, useState } from "react"

import type { Agent, AgentType } from "@/lib/agents/types"
import { getCategoryLabel, type CategoryId } from "@/lib/data/categories"
import { AGENT_TYPE_OPTIONS } from "@/lib/publish/constants"
import { cn } from "@/lib/utils"
import { AgentCard } from "@/components/agent/agent-card"

type SortId = "installs" | "recent" | "name"

const SORTS: { id: SortId; label: string }[] = [
  { id: "installs", label: "Most installed" },
  { id: "recent", label: "Recently updated" },
  { id: "name", label: "Name" },
]

const SORTERS: Record<SortId, (a: Agent, b: Agent) => number> = {
  installs: (a, b) => b.downloads_count - a.downloads_count,
  recent: (a, b) => b.updated_at.localeCompare(a.updated_at),
  name: (a, b) => a.name.localeCompare(b.name),
}

type PortfolioProps = {
  agents: Agent[]
}

const chipClass = (active: boolean) =>
  cn(
    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors",
    active
      ? "border-primary/40 bg-primary/10 font-medium text-primary"
      : "border-muted/40 text-muted-foreground hover:border-muted/70 hover:text-foreground"
  )

/** Portfolio d'un créateur : tous ses agents, filtrables par type et catégorie, et triables. */
export function Portfolio({ agents }: PortfolioProps) {
  const [type, setType] = useState<AgentType | null>(null)
  const [category, setCategory] = useState<CategoryId | null>(null)
  const [sort, setSort] = useState<SortId>("installs")

  // Seuls les types et catégories présents chez ce créateur sont proposés.
  const types = AGENT_TYPE_OPTIONS.filter((option) =>
    agents.some((agent) => agent.agent_type === option.id)
  )
  const categories = [...new Set(agents.map((agent) => agent.category))]

  const visible = useMemo(
    () =>
      agents
        .filter(
          (agent) =>
            (!type || agent.agent_type === type) &&
            (!category || agent.category === category)
        )
        .sort(SORTERS[sort]),
    [agents, type, category, sort]
  )

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {types.length > 1 &&
            types.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={type === option.id}
                onClick={() =>
                  setType((current) =>
                    current === option.id ? null : option.id
                  )
                }
                className={chipClass(type === option.id)}
              >
                <option.icon aria-hidden className="size-3.5" />
                {option.label}
              </button>
            ))}
          {categories.length > 1 &&
            categories.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={category === id}
                onClick={() =>
                  setCategory((current) => (current === id ? null : id))
                }
                className={chipClass(category === id)}
              >
                {getCategoryLabel(id)}
              </button>
            ))}
        </div>

        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="sr-only sm:not-sr-only">Sort</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortId)}
            className="h-9 rounded-4xl border border-input bg-input/30 px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {SORTS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-muted/50 px-6 py-10 text-center text-muted-foreground">
          No agent matches these filters.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      )}
    </div>
  )
}
