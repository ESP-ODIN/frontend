// Palette de recherche ⌘K.

"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import {
  ArrowRight,
  Clock,
  CornerDownLeft,
  Download,
  Hash,
  Search,
  User,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import {
  collectCreators,
  creatorDisplayName,
  creatorLabel,
  searchCreators,
  type Creator,
} from "@/lib/agents/creator"
import { searchAgents } from "@/lib/agents/search"
import { formatCompactCount } from "@/lib/format/count"
import {
  COMMAND_ACTIONS,
  COMMAND_PAGES,
  type CommandPage,
} from "@/lib/navigation/command-pages"
import type { Agent } from "@/lib/agents/types"
import { creatorHref } from "@/lib/navigation/routes"
import { API_GAPS } from "@/lib/api/gaps"

import { AgentIcon } from "@/components/agent/agent-icon"
import { AgentTypeBadge } from "@/components/agent/agent-type-badge"
import { DevMark } from "@/components/dev/dev-mark"
import { DevMarksToggle } from "@/components/dev/dev-marks-toggle"

export const commandMenuHandle = DialogPrimitive.createHandle()

type Group =
  | "Recent"
  | "Quick actions"
  | "Popular agents"
  | "Agents"
  | "Creators"
  | "Go to"
  | "Marketplace"

type ResultItem = {
  id: string
  href: string
  group: Group
  recent?: RecentEntry
  render: () => React.ReactNode
}

type RecentEntry = {
  id: string
  href: string
  kind: "agent" | "creator"
  label: string
  hint: string
}

const RECENT_KEY = "odin:cmdk-recent:v1"
const MAX_RECENT = 4
const MAX_AGENTS = 6
const MAX_CREATORS = 4

function readRecent(): RecentEntry[] {
  try {
    return JSON.parse(
      window.localStorage.getItem(RECENT_KEY) ?? "[]"
    ) as RecentEntry[]
  } catch {
    return []
  }
}

function writeRecent(entries: RecentEntry[]) {
  try {
    window.localStorage.setItem(
      RECENT_KEY,
      JSON.stringify(entries.slice(0, MAX_RECENT))
    )
  } catch {}
}

function Row({
  icon,
  title,
  subtitle,
  aside,
}: {
  icon: React.ReactNode
  title: React.ReactNode
  subtitle?: React.ReactNode
  aside?: React.ReactNode
}) {
  return (
    <>
      {icon}
      <div className="flex min-w-0 flex-1 flex-col text-left">
        <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-foreground">
          {title}
        </span>
        {subtitle && (
          <span className="truncate text-xs text-muted-foreground">
            {subtitle}
          </span>
        )}
      </div>
      {aside}
      <CornerDownLeft
        aria-hidden
        className="size-3.5 shrink-0 text-muted-foreground opacity-0 group-data-active/item:opacity-100"
      />
    </>
  )
}

function IconBox({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-muted/30 bg-muted/10 text-muted-foreground group-data-active/item:border-primary/30 group-data-active/item:text-primary [&_svg]:size-4">
      {children}
    </span>
  )
}

function CreatorAvatar() {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary to-orange-400 text-primary-foreground">
      <User className="size-4" />
    </span>
  )
}

function toAgentItem(agent: Agent, group: Group): ResultItem {
  return {
    id: `${group}-agent-${agent.id}`,
    href: `/agents/${agent.id}`,
    group,
    recent: {
      id: `agent-${agent.id}`,
      href: `/agents/${agent.id}`,
      kind: "agent",
      label: agent.name,
      hint: `by ${creatorLabel(agent)}`,
    },
    render: () => (
      <Row
        icon={
          <AgentIcon name={agent.name} className="size-8 rounded-lg text-xs" />
        }
        title={
          <>
            <span className="truncate font-mono font-bold">{agent.name}</span>
            <AgentTypeBadge type={agent.agent_type} />
          </>
        }
        subtitle={
          <>
            by {creatorLabel(agent)}{" "}
            {!agent.creator_username && (
              <DevMark kind="missing" note={API_GAPS.catalog.creatorUsername} />
            )}
            {agent.description && <> · {agent.description}</>}
          </>
        }
        aside={
          <span className="flex shrink-0 items-center gap-1 font-mono text-[11px] text-muted-foreground tabular-nums">
            <Download aria-hidden className="size-3" />
            {formatCompactCount(agent.downloads_count)}
          </span>
        }
      />
    ),
  }
}

function toCreatorItem(creator: Creator): ResultItem {
  const label = creatorDisplayName(creator)
  const hint = `${creator.agentCount} agent${creator.agentCount === 1 ? "" : "s"} · ${formatCompactCount(creator.installs)} installs`
  return {
    id: `creator-${creator.id}`,
    href: creatorHref(creator.id),
    group: "Creators",
    recent: {
      id: `creator-${creator.id}`,
      href: creatorHref(creator.id),
      kind: "creator",
      label,
      hint,
    },
    render: () => (
      <Row
        icon={<CreatorAvatar />}
        title={
          <span className="flex items-center gap-1.5 truncate font-mono font-bold">
            {label}
            {!creator.username && (
              <DevMark kind="missing" note={API_GAPS.catalog.creatorUsername} />
            )}
          </span>
        }
        subtitle={creator.name ? `${creator.name} · ${hint}` : hint}
      />
    ),
  }
}

function toPageItem(page: CommandPage, group: Group): ResultItem {
  return {
    id: `${group}-${page.href}`,
    href: page.href,
    group,
    render: () => (
      <Row
        icon={
          <IconBox>
            <page.icon />
          </IconBox>
        }
        title={page.label}
        subtitle={page.description}
      />
    ),
  }
}

function toRecentItem(entry: RecentEntry): ResultItem {
  return {
    id: `recent-${entry.id}`,
    href: entry.href,
    group: "Recent",
    recent: entry,
    render: () => (
      <Row
        icon={
          entry.kind === "agent" ? (
            <AgentIcon
              name={entry.label}
              className="size-8 rounded-lg text-xs"
            />
          ) : (
            <CreatorAvatar />
          )
        }
        title={
          <span className="truncate font-mono font-bold">{entry.label}</span>
        }
        subtitle={entry.hint}
        aside={
          <Clock
            aria-hidden
            className="size-3.5 shrink-0 text-muted-foreground"
          />
        }
      />
    ),
  }
}

function toMarketplaceItem(query: string, tag: string | null): ResultItem {
  const href = tag
    ? `/marketplace?tag=${encodeURIComponent(tag)}`
    : `/marketplace?q=${encodeURIComponent(query)}`
  return {
    id: `marketplace-${href}`,
    href,
    group: "Marketplace",
    render: () => (
      <Row
        icon={<IconBox>{tag ? <Hash /> : <Search />}</IconBox>}
        title={
          tag ? `Browse #${tag} agents` : `Search “${query}” in the marketplace`
        }
        aside={
          <ArrowRight
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground"
          />
        }
      />
    ),
  }
}

function matchesPage(page: CommandPage, query: string) {
  return `${page.label} ${page.description} ${page.keywords ?? ""} ${page.href}`
    .toLowerCase()
    .includes(query)
}

async function fetchAgents(): Promise<Agent[]> {
  try {
    const res = await fetch("/api/agents")
    if (!res.ok) return []
    return ((await res.json()) as { data: Agent[] }).data
  } catch {
    return []
  }
}

type CommandMenuProps = {
  isLoggedIn: boolean
}

export function CommandMenu({ isLoggedIn }: CommandMenuProps) {
  const router = useRouter()
  const [query, setQuery] = React.useState("")
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [agents, setAgents] = React.useState<Agent[]>([])
  const [recent, setRecent] = React.useState<RecentEntry[]>([])
  const inputRef = React.useRef<HTMLInputElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        if (commandMenuHandle.isOpen) commandMenuHandle.close()
        else commandMenuHandle.open(null)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const pages = React.useMemo(
    () => COMMAND_PAGES.filter((page) => isLoggedIn || !page.auth),
    [isLoggedIn]
  )
  const actions = React.useMemo(
    () => COMMAND_ACTIONS.filter((action) => isLoggedIn || !action.auth),
    [isLoggedIn]
  )
  const creators = React.useMemo(() => collectCreators(agents), [agents])

  const results = React.useMemo((): ResultItem[] => {
    const q = query.trim().toLowerCase()

    if (!q) {
      const popular = [...agents]
        .sort((a, b) => b.downloads_count - a.downloads_count)
        .slice(0, 3)
      return [
        ...recent.map(toRecentItem),
        ...actions.map((action) => toPageItem(action, "Quick actions")),
        ...pages.map((page) => toPageItem(page, "Go to")),
        ...popular.map((agent) => toAgentItem(agent, "Popular agents")),
      ]
    }

    if (q.startsWith("/")) {
      const pageQuery = q.slice(1)
      return [...actions, ...pages]
        .filter((page) => matchesPage(page, pageQuery))
        .map((page) => toPageItem(page, "Go to"))
    }

    if (q.startsWith("@")) {
      const creatorQuery = q.slice(1)
      const found = creatorQuery
        ? searchCreators(creators, creatorQuery, 8)
        : [...creators].sort((a, b) => b.installs - a.installs).slice(0, 8)
      return found.map(toCreatorItem)
    }

    if (q.startsWith("#")) {
      const tag = q.slice(1)
      const tagged = agents.filter((agent) =>
        agent.tags?.some((t) => t.toLowerCase().startsWith(tag))
      )
      return [
        ...tagged
          .slice(0, MAX_AGENTS)
          .map((agent) => toAgentItem(agent, "Agents")),
        ...(tag ? [toMarketplaceItem(q, tag)] : []),
      ]
    }

    const foundAgents = searchAgents(agents, q, []).slice(0, MAX_AGENTS)
    return [
      ...foundAgents.map((agent) => toAgentItem(agent, "Agents")),
      ...searchCreators(creators, q, MAX_CREATORS).map(toCreatorItem),
      ...[...actions, ...pages]
        .filter((page) => matchesPage(page, q))
        .map((page) => toPageItem(page, "Go to")),
      ...(foundAgents.length > 0
        ? [toMarketplaceItem(query.trim(), null)]
        : []),
    ]
  }, [agents, creators, pages, actions, recent, query])

  const groups = React.useMemo(() => {
    const map = new Map<Group, ResultItem[]>()
    for (const item of results)
      map.set(item.group, [...(map.get(item.group) ?? []), item])
    return Array.from(map.entries())
  }, [results])

  React.useEffect(() => {
    listRef.current
      ?.querySelector("[data-active]")
      ?.scrollIntoView({ block: "nearest" })
  }, [activeIndex])

  function navigate(item: ResultItem) {
    if (item.recent) {
      const entry = item.recent
      const next = [
        entry,
        ...readRecent().filter((other) => other.id !== entry.id),
      ]
      writeRecent(next)
      setRecent(next.slice(0, MAX_RECENT))
    }
    commandMenuHandle.close()
    router.push(item.href)
  }

  function clearRecent() {
    writeRecent([])
    setRecent([])
    setActiveIndex(0)
    inputRef.current?.focus()
  }

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault()
      setActiveIndex((index) =>
        results.length ? (index + 1) % results.length : 0
      )
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setActiveIndex((index) =>
        results.length ? (index - 1 + results.length) % results.length : 0
      )
    } else if (event.key === "Enter") {
      event.preventDefault()
      const item = results[activeIndex]
      if (item) navigate(item)
    }
  }

  return (
    <DialogPrimitive.Root
      handle={commandMenuHandle}
      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          setRecent(readRecent())
          fetchAgents().then(setAgents)
        } else {
          setQuery("")
          setActiveIndex(0)
        }
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Popup
          initialFocus={inputRef}
          className="fixed top-[15%] left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 flex-col overflow-hidden rounded-2xl border border-muted/40 bg-popover text-popover-foreground shadow-2xl outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
        >
          <DialogPrimitive.Title className="sr-only">
            Search
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            Search agents, creators and pages
          </DialogPrimitive.Description>

          <div className="flex items-center gap-3 border-b border-muted/40 px-4">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setActiveIndex(0)
              }}
              onKeyDown={onInputKeyDown}
              placeholder="Search agents, creators, pages…"
              aria-label="Search"
              className="h-12 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("")
                  setActiveIndex(0)
                  inputRef.current?.focus()
                }}
                className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/10 hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            ) : (
              <kbd className="shrink-0 rounded-md border border-muted/40 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                ESC
              </kbd>
            )}
          </div>

          <div
            ref={listRef}
            className="max-h-[min(26rem,60vh)] overflow-y-auto p-2"
          >
            {groups.length === 0 && (
              <div className="flex flex-col items-center gap-1 p-8 text-center">
                <p className="text-sm text-foreground">
                  No results for “{query.trim()}”
                </p>
                <p className="text-xs text-muted-foreground">
                  Try <span className="font-mono">@</span> for creators or{" "}
                  <span className="font-mono">#</span> for tags.
                </p>
              </div>
            )}
            {groups.map(([group, groupItems]) => (
              <div key={group} className="mb-2 last:mb-0">
                <div className="flex items-center justify-between px-2 py-1.5">
                  <p className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                    {group}
                  </p>
                  {group === "Recent" && (
                    <button
                      type="button"
                      onClick={clearRecent}
                      className="font-mono text-[11px] text-muted-foreground hover:text-foreground"
                    >
                      Clear
                    </button>
                  )}
                </div>
                {groupItems.map((item) => {
                  const index = results.indexOf(item)
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseMove={() =>
                        index !== activeIndex && setActiveIndex(index)
                      }
                      onClick={() => navigate(item)}
                      data-active={index === activeIndex || undefined}
                      className={cn(
                        "group/item flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors",
                        index === activeIndex && "bg-muted/10"
                      )}
                    >
                      {item.render()}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-muted/40 px-4 py-2.5 font-mono text-[11px] text-muted-foreground">
            <div className="flex items-center gap-3">
              <DevMarksToggle />
              <span className="hidden items-center gap-3 sm:flex">
                <span>
                  <kbd className="text-foreground/80">@</kbd> creators
                </span>
                <span>
                  <kbd className="text-foreground/80">#</kbd> tags
                </span>
                <span>
                  <kbd className="text-foreground/80">/</kbd> pages
                </span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <CornerDownLeft className="size-3" /> open
              </span>
              <span>↑↓ move</span>
            </div>
          </div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
