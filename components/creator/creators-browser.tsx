"use client"

import { useEffect, useMemo, useState } from "react"
import { ChevronDown, LayoutGrid, List, Search, Users, X } from "lucide-react"

import { creatorDisplayName, type CreatorSummary } from "@/lib/agents/creator"
import { normalize } from "@/lib/agents/search"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { cn } from "@/lib/utils"
import { CreatorCard, CreatorListItem } from "@/components/creator/creator-card"

type SortKey = "installs" | "agents"

const SORTS: { id: SortKey; label: string }[] = [
  { id: "installs", label: "Most installs" },
  { id: "agents", label: "Most agents" },
]

type ViewMode = "grid" | "list"

const VIEWS: { id: ViewMode; label: string; icon: typeof List }[] = [
  { id: "grid", label: "Grid view", icon: LayoutGrid },
  { id: "list", label: "List view", icon: List },
]

/** Nombre de créateurs affichés au départ, puis ajoutés à chaque « Show more ». */
const PAGE_SIZE = 24
const VIEW_STORAGE_KEY = "odin:creators-view"

function sortCreators(
  creators: CreatorSummary[],
  sort: SortKey
): CreatorSummary[] {
  if (sort === "installs") return creators
  return [...creators].sort(
    (a, b) => b.agentCount - a.agentCount || a.rank - b.rank
  )
}

type CreatorsBrowserProps = {
  /** Déjà classés par installs (voir summarizeCreators). */
  creators: CreatorSummary[]
}

/**
 * Recherche, tri et affichage (grille ou liste) de l'annuaire, côté client sur la liste déjà
 * chargée. Seuls les PAGE_SIZE premiers sont rendus, « Show more » ajoute la tranche suivante.
 */
export function CreatorsBrowser({ creators }: CreatorsBrowserProps) {
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<SortKey>("installs")
  const [view, setView] = useState<ViewMode>("grid")
  const [limit, setLimit] = useState(PAGE_SIZE)
  const debouncedQuery = useDebouncedValue(query, 150)

  // Vue choisie mémorisée par navigateur ; simple confort, la grille reste le défaut.
  useEffect(() => {
    try {
      if (localStorage.getItem(VIEW_STORAGE_KEY) === "list") setView("list")
    } catch {}
  }, [])

  function changeView(next: ViewMode) {
    setView(next)
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, next)
    } catch {}
  }

  // Nouvelle recherche ou nouveau tri : on repart de la première tranche.
  useEffect(() => setLimit(PAGE_SIZE), [debouncedQuery, sort])

  const visible = useMemo(() => {
    // Recherche sur le pseudo affiché uniquement (le début de l'id tant que l'API ne renvoie pas le pseudo).
    const needle = normalize(debouncedQuery).replace(/^@/, "")
    const matched = needle
      ? creators.filter((creator) =>
          normalize(creatorDisplayName(creator))
            .replace(/^@/, "")
            .includes(needle)
        )
      : creators
    return sortCreators(matched, sort)
  }, [creators, debouncedQuery, sort])
  const shown = visible.slice(0, limit)
  const remaining = visible.length - shown.length

  return (
    <section className="flex flex-col gap-6" aria-label="Creators">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative flex w-full items-center sm:max-w-sm">
          <span className="sr-only">Search creators</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by @username"
            className="h-11 w-full rounded-xl border border-muted/40 bg-background-100 pr-10 pl-10 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary/40 focus-visible:ring-[3px] focus-visible:ring-ring/50 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 rounded-md p-1.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </label>

        <div className="flex gap-2">
          <div
            role="radiogroup"
            aria-label="Sort creators"
            className="flex flex-1 gap-1 rounded-xl border border-muted/40 p-1"
          >
            {SORTS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={sort === option.id}
                onClick={() => setSort(option.id)}
                className={cn(
                  "flex-1 rounded-lg px-3 py-1.5 text-sm whitespace-nowrap transition-colors",
                  sort === option.id
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div
            role="radiogroup"
            aria-label="Display"
            className="flex gap-1 rounded-xl border border-muted/40 p-1"
          >
            {VIEWS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={view === option.id}
                aria-label={option.label}
                title={option.label}
                onClick={() => changeView(option.id)}
                className={cn(
                  "rounded-lg p-2 transition-colors",
                  view === option.id
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <option.icon aria-hidden className="size-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {visible.length} creator{visible.length === 1 ? "" : "s"}
        {debouncedQuery.trim() && <> matching “{debouncedQuery.trim()}”</>}
      </p>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-muted/50 px-6 py-14 text-center">
          <Users aria-hidden className="size-6 text-muted-foreground" />
          <p className="text-muted-foreground">
            {creators.length === 0
              ? "No creator has published an agent yet."
              : "No creator matches this search."}
          </p>
        </div>
      ) : view === "grid" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((creator) => (
            <CreatorCard key={creator.id} creator={creator} />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-muted/40 bg-background-100">
          <div
            aria-hidden
            className="hidden grid-cols-[minmax(0,1.2fr)_5rem_5rem_6rem_minmax(0,1.4fr)_1rem] gap-x-4 border-b border-muted/40 px-4 py-2.5 font-mono text-[11px] tracking-wider text-muted-foreground uppercase md:grid"
          >
            <span>Creator</span>
            <span>Agents</span>
            <span>Installs</span>
            <span>Since</span>
            <span>Most installed agent</span>
          </div>
          <ul className="divide-y divide-muted/30">
            {shown.map((creator) => (
              <CreatorListItem key={creator.id} creator={creator} />
            ))}
          </ul>
        </div>
      )}

      {remaining > 0 && (
        <button
          type="button"
          onClick={() => setLimit((current) => current + PAGE_SIZE)}
          className="inline-flex items-center gap-1.5 self-center rounded-full border border-muted/40 px-5 py-2 text-sm text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          Show more
          <span className="font-mono text-xs text-muted-foreground">
            ({shown.length} of {visible.length})
          </span>
          <ChevronDown aria-hidden className="size-4" />
        </button>
      )}
    </section>
  )
}
