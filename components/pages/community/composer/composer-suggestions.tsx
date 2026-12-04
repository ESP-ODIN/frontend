// Suggestions de l'éditeur de post : @ pour mentionner une personne, # pour un agent ou un tag.

"use client"

import { useMemo, useState, type KeyboardEvent } from "react"
import { AtSign, Bot, Hash } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { toTag } from "@/lib/social/content"
import { cn } from "@/lib/utils"
import { usePeople } from "@/hooks/use-people"

import { UserAvatar } from "@/components/shared/social/user-avatar"

type Trigger = { sigil: "@" | "#"; query: string; start: number; end: number }

type Suggestion = {
  key: string
  insert: string
  label: string
  hint: string
  kind: "person" | "agent" | "tag"
  personId?: string
}

const TRIGGER_RE = /(^|[\s(])([@#])([\p{L}\p{N}_.-]{0,40})$/u
const MAX_SUGGESTIONS = 6

function findTrigger(text: string, caret: number): Trigger | null {
  const match = text.slice(0, caret).match(TRIGGER_RE)
  if (!match) return null
  const start = caret - match[2].length - match[3].length
  return {
    sigil: match[2] as "@" | "#",
    query: match[3].toLowerCase(),
    start,
    end: caret,
  }
}

export function useComposerSuggestions({
  agents,
  tags,
  value,
  onChange,
}: {
  agents: Agent[]
  tags: string[]
  value: string
  onChange: (value: string, caret: number) => void
}) {
  const people = usePeople()
  const [trigger, setTrigger] = useState<Trigger | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const suggestions = useMemo((): Suggestion[] => {
    if (!trigger) return []
    const { sigil, query } = trigger
    if (sigil === "@") {
      return people.all
        .filter((person) => person.username)
        .filter(
          (person) =>
            person.username!.toLowerCase().includes(query) ||
            person.name?.toLowerCase().includes(query)
        )
        .slice(0, MAX_SUGGESTIONS)
        .map((person) => ({
          key: person.id,
          insert: `@${person.username}`,
          label: person.name || `@${person.username}`,
          hint: `@${person.username}`,
          kind: "person",
          personId: person.id,
        }))
    }
    const agentMatches: Suggestion[] = agents
      .filter((agent) => toTag(agent.name).includes(query))
      .slice(0, 4)
      .map((agent) => ({
        key: `agent-${agent.id}`,
        insert: `#${toTag(agent.name)}`,
        label: agent.name,
        hint: "agent",
        kind: "agent",
      }))
    const agentTags = new Set(agentMatches.map((item) => item.insert))
    const tagMatches: Suggestion[] = tags
      .filter((tag) => tag.includes(query) && !agentTags.has(`#${tag}`))
      .map((tag) => ({
        key: `tag-${tag}`,
        insert: `#${tag}`,
        label: `#${tag}`,
        hint: "tag",
        kind: "tag",
      }))
    return [...agentMatches, ...tagMatches].slice(0, MAX_SUGGESTIONS)
  }, [trigger, people.all, agents, tags])

  function update(text: string, caret: number) {
    setTrigger(findTrigger(text, caret))
    setActiveIndex(0)
  }

  function apply(suggestion: Suggestion) {
    if (!trigger) return
    const before = value.slice(0, trigger.start)
    const after = value.slice(trigger.end).replace(/^\S*/, "")
    const inserted = `${suggestion.insert} `
    onChange(
      before + inserted + after.replace(/^ /, ""),
      before.length + inserted.length
    )
    setTrigger(null)
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>): boolean {
    if (!trigger || suggestions.length === 0) return false
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      setActiveIndex(
        (index) => (index + step + suggestions.length) % suggestions.length
      )
      return true
    }
    if (
      (event.key === "Enter" && !event.metaKey && !event.ctrlKey) ||
      event.key === "Tab"
    ) {
      event.preventDefault()
      apply(suggestions[activeIndex])
      return true
    }
    if (event.key === "Escape") {
      event.preventDefault()
      event.stopPropagation()
      setTrigger(null)
      return true
    }
    return false
  }

  return {
    update,
    onKeyDown,
    close: () => setTrigger(null),
    menu:
      trigger && suggestions.length > 0 ? (
        <SuggestionMenu
          suggestions={suggestions}
          activeIndex={activeIndex}
          onHover={setActiveIndex}
          onPick={apply}
        />
      ) : null,
  }
}

const KIND_ICONS = { agent: Bot, tag: Hash, person: AtSign }

function SuggestionMenu({
  suggestions,
  activeIndex,
  onHover,
  onPick,
}: {
  suggestions: Suggestion[]
  activeIndex: number
  onHover: (index: number) => void
  onPick: (suggestion: Suggestion) => void
}) {
  return (
    <ul
      role="listbox"
      className="absolute top-full left-0 z-30 mt-1 w-72 animate-in rounded-xl border border-muted/40 bg-popover p-1 shadow-xl duration-150 fade-in-0 zoom-in-95"
    >
      {suggestions.map((suggestion, index) => {
        const Icon = KIND_ICONS[suggestion.kind]
        return (
          <li
            key={suggestion.key}
            role="option"
            aria-selected={index === activeIndex}
          >
            <button
              type="button"
              onMouseDown={(event) => {
                event.preventDefault()
                onPick(suggestion)
              }}
              onMouseMove={() => onHover(index)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm",
                index === activeIndex && "bg-muted/15"
              )}
            >
              {suggestion.personId ? (
                <UserAvatar
                  seed={suggestion.personId}
                  label={suggestion.label}
                  size="sm"
                />
              ) : (
                <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon className="size-3.5" />
                </span>
              )}
              <span className="min-w-0 flex-1 truncate font-medium text-foreground">
                {suggestion.label}
              </span>
              <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                {suggestion.hint}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
