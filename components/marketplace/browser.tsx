// Recherche, filtres et grille de la marketplace.

"use client"

import { useEffect, useMemo, useState } from "react"

import type { Agent } from "@/lib/agents/types"
import {
  countActiveFilters,
  emptyFilters,
  filterAgents,
  type MarketplaceFilters,
  SORT_OPTIONS,
  sortAgents,
  type MarketplaceSort,
} from "@/lib/agents/filters"
import { searchAgents } from "@/lib/agents/search"

import { FilterBar } from "@/components/marketplace/filter-bar"
import { FilterSheet } from "@/components/marketplace/filter-sheet"
import { SpotlightCard } from "@/components/marketplace/spotlight-card"
import { SearchBar } from "@/components/marketplace/search-bar"
import { AgentGrid } from "@/components/marketplace/agent-grid"
import { ScrollReveal } from "@/components/motion/scroll-reveal"

type MarketplaceBrowserProps = {
  agents: Agent[]
  initialQuery?: string
  initialTags?: string[]
}

export function MarketplaceBrowser({
  agents,
  initialQuery = "",
  initialTags = [],
}: MarketplaceBrowserProps) {
  const [filters, setFilters] = useState<MarketplaceFilters>(emptyFilters)
  const [query, setQuery] = useState(initialQuery)
  const [tags, setTags] = useState<string[]>(initialTags)
  const [chosenSort, setChosenSort] = useState<MarketplaceSort | null>(null)
  const searching = query.trim().length > 0
  const sort: MarketplaceSort =
    chosenSort === "relevance" && !searching
      ? "installs"
      : (chosenSort ?? (searching ? "relevance" : "installs"))
  const sortOptions = SORT_OPTIONS.filter(
    (option) => option.id !== "relevance" || searching
  )

  const filteredAgents = useMemo(
    () => searchAgents(filterAgents(agents, filters), query, tags),
    [agents, filters, query, tags]
  )
  const spotlightAgents = useMemo(
    () => agents.filter((agent) => agent.spotlight),
    [agents]
  )
  const activeCount = countActiveFilters(filters)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    params.delete("q")
    params.delete("tag")
    if (query.trim()) params.set("q", query.trim())
    for (const tag of tags) params.append("tag", tag)
    const search = params.toString()
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${search ? `?${search}` : ""}`
    )
  }, [query, tags])

  return (
    <div className="flex flex-col gap-10 lg:flex-row">
      <ScrollReveal className="hidden lg:flex">
        <FilterBar agents={agents} filters={filters} onChange={setFilters} />
      </ScrollReveal>
      <div className="flex min-w-0 flex-2 flex-col gap-6 sm:gap-8">
        <FilterSheet
          agents={agents}
          filters={filters}
          onChange={setFilters}
          activeCount={activeCount}
        />
        <SpotlightCard agents={spotlightAgents} />
        <div className="flex flex-col gap-3">
          <SearchBar
            agents={agents}
            query={query}
            tags={tags}
            onQueryChange={setQuery}
            onTagsChange={setTags}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {filteredAgents.length.toLocaleString("en-US")} agent
              {filteredAgents.length !== 1 && "s"} found
            </p>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              Sort by
              <select
                value={sort}
                onChange={(event) =>
                  setChosenSort(event.target.value as MarketplaceSort)
                }
                className="h-9 rounded-4xl border border-input bg-input/30 px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {sortOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <AgentGrid agents={sortAgents(filteredAgents, sort)} />
      </div>
    </div>
  )
}
