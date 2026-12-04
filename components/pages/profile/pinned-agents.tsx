// Agents épinglés sur un profil, choisis par la personne parmi tout le catalogue.

"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Check, Pin, PinOff, Plus, Search } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { searchAgents } from "@/lib/agents/search"
import { API_GAPS } from "@/lib/api/gaps"
import {
  getPinnedAgentIds,
  setPinnedAgentIds,
} from "@/lib/api/social/pinned-agents"
import { formatCompactCount } from "@/lib/format/count"
import { agentHref } from "@/lib/navigation/routes"
import { cn } from "@/lib/utils"
import { useCatalog } from "@/hooks/use-catalog"

import { AgentIcon } from "@/components/shared/agent/agent-icon"
import { AgentTypeBadge } from "@/components/shared/agent/agent-type-badge"
import { DevMark } from "@/components/dev/dev-mark"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"

const MAX_PINNED_AGENTS = 6

type PinnedAgentsProps = {
  userId: string
  isMe: boolean
}

export function PinnedAgents({ userId, isMe }: PinnedAgentsProps) {
  const catalog = useCatalog()
  const [pinnedIds, setPinnedIds] = useState<string[] | null>(null)
  const [picking, setPicking] = useState(false)

  useEffect(() => {
    getPinnedAgentIds(userId).then(setPinnedIds)
  }, [userId])

  const byId = useMemo(
    () => new Map((catalog ?? []).map((agent) => [agent.id, agent])),
    [catalog]
  )
  const pinned = (pinnedIds ?? []).flatMap((id) => byId.get(id) ?? [])

  async function save(ids: string[]) {
    setPinnedIds(await setPinnedAgentIds(userId, ids))
  }

  if (!catalog || !pinnedIds) return null
  if (!isMe && pinned.length === 0) return null

  return (
    <section
      id="pinned-agents-section"
      aria-labelledby="pinned-agents"
      className="flex scroll-mt-28 flex-col gap-3"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="pinned-agents"
          className="flex items-center gap-1.5 text-sm font-medium text-foreground"
        >
          <Pin aria-hidden className="size-4 text-primary" />
          Pinned agents
          <DevMark kind="mock" note={API_GAPS.social.pinnedAgents} />
        </h2>
        {isMe && pinned.length > 0 && (
          <Button variant="ghost" size="xs" onClick={() => setPicking(true)}>
            Edit pins
          </Button>
        )}
      </div>

      {pinned.length > 0 ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {pinned.map((agent) => (
            <li key={agent.id} className="group/pin relative">
              <PinnedAgentCard agent={agent} />
              {isMe && (
                <button
                  type="button"
                  aria-label={`Unpin ${agent.name}`}
                  title="Unpin"
                  onClick={() =>
                    save(pinnedIds.filter((id) => id !== agent.id))
                  }
                  className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-background/80 text-muted-foreground opacity-0 shadow-sm ring-1 ring-muted/40 transition-opacity group-hover/pin:opacity-100 hover:text-destructive focus-visible:opacity-100"
                >
                  <PinOff className="size-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-muted/50 px-4 py-6 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
        >
          <Plus className="size-4" />
          Pin your favorite agents to your profile
        </button>
      )}

      {isMe && (
        <PinPicker
          open={picking}
          onOpenChange={setPicking}
          catalog={catalog}
          pinnedIds={pinnedIds}
          onSave={save}
        />
      )}
    </section>
  )
}

function PinnedAgentCard({ agent }: { agent: Agent }) {
  return (
    <Link
      href={agentHref(agent.id)}
      className="flex h-full items-start gap-3 rounded-2xl border border-muted/30 bg-background-100 p-4 transition-colors hover:border-primary/30"
    >
      <AgentIcon name={agent.name} className="size-10 shrink-0" />
      <span className="flex min-w-0 flex-col gap-1">
        <span className="flex items-center gap-2">
          <span className="truncate font-mono text-sm font-bold text-foreground">
            {agent.name}
          </span>
          <AgentTypeBadge type={agent.agent_type} />
        </span>
        {agent.description && (
          <span className="line-clamp-2 text-xs text-muted-foreground">
            {agent.description}
          </span>
        )}
        <span className="font-mono text-[11px] text-muted-foreground">
          {formatCompactCount(agent.downloads_count)} installs
        </span>
      </span>
    </Link>
  )
}

function PinPicker({
  open,
  onOpenChange,
  catalog,
  pinnedIds,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  catalog: Agent[]
  pinnedIds: string[]
  onSave: (ids: string[]) => Promise<void>
}) {
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<string[]>(pinnedIds)
  const full = selected.length >= MAX_PINNED_AGENTS

  const results = useMemo(
    () =>
      (query.trim() ? searchAgents(catalog, query, []) : catalog).slice(0, 30),
    [catalog, query]
  )

  function openChange(next: boolean) {
    if (next) {
      setSelected(pinnedIds)
      setQuery("")
    }
    onOpenChange(next)
  }

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : current.length < MAX_PINNED_AGENTS
          ? [...current, id]
          : current
    )
  }

  async function save() {
    await onSave(selected)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={openChange}>
      <DialogContent className="gap-4 sm:max-w-lg">
        <div className="flex items-baseline justify-between gap-3 pr-8">
          <DialogTitle>Pin agents to your profile</DialogTitle>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {selected.length} / {MAX_PINNED_AGENTS}
          </span>
        </div>

        <label className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search all agents…"
            aria-label="Search agents"
            className="h-10 w-full rounded-xl border border-input bg-transparent pr-3 pl-9 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          />
        </label>

        <ul className="-mx-2 flex max-h-80 flex-col overflow-y-auto">
          {results.length === 0 && (
            <li className="px-2 py-6 text-center text-sm text-muted-foreground">
              No agent matches “{query}”.
            </li>
          )}
          {results.map((agent) => {
            const checked = selected.includes(agent.id)
            return (
              <li key={agent.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  disabled={!checked && full}
                  onClick={() => toggle(agent.id)}
                  className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-muted/10 disabled:opacity-40"
                >
                  <AgentIcon
                    name={agent.name}
                    className="size-8 shrink-0 text-xs"
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-mono text-sm font-bold text-foreground">
                      {agent.name}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {agent.description}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-md border",
                      checked
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-muted/50"
                    )}
                  >
                    {checked && <Check className="size-3.5" />}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => openChange(false)}>
            Cancel
          </Button>
          <Button onClick={save}>Save pins</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
