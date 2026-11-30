"use client"

import { useMemo, useRef, useState } from "react"
import { Search } from "lucide-react"

import { cn } from "@/lib/utils"
import { ALL_EMOJIS, EMOJI_CATEGORIES } from "@/lib/social/emoji-catalog"
import { firstEmoji } from "@/lib/social/reactions"

type EmojiPickerProps = {
  /** Emojis déjà choisis par moi : mis en évidence dans la grille. */
  selected: Set<string>
  onPick: (emoji: string) => void
}

/**
 * Sélecteur d'emojis : recherche par mot-clé, catégories, et n'importe quel emoji tapé ou collé
 * dans le champ (clavier emoji de l'OS) pour ceux qui ne sont pas dans le catalogue.
 */
export function EmojiPicker({ selected, onPick }: EmojiPickerProps) {
  const [query, setQuery] = useState("")
  const gridRef = useRef<HTMLDivElement>(null)

  const typed = firstEmoji(query)
  const search = query.trim().toLowerCase()
  const results = useMemo(
    () =>
      search && !typed
        ? ALL_EMOJIS.filter((entry) => entry.keywords.includes(search))
        : [],
    [search, typed]
  )

  function jumpTo(categoryId: string) {
    setQuery("")
    requestAnimationFrame(() =>
      gridRef.current
        ?.querySelector(`[data-category="${categoryId}"]`)
        ?.scrollIntoView({ block: "start", behavior: "smooth" })
    )
  }

  const cell = (emoji: string, label: string) => (
    <button
      key={emoji}
      type="button"
      aria-label={label}
      title={label}
      onClick={() => onPick(emoji)}
      className={cn(
        "flex size-8 items-center justify-center rounded-lg text-xl leading-none transition-transform outline-none hover:scale-125 hover:bg-foreground/5 focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-95",
        selected.has(emoji) && "bg-primary/15 ring-1 ring-primary/30 ring-inset"
      )}
    >
      {emoji}
    </button>
  )

  return (
    <div className="flex w-[296px] flex-col gap-2">
      <label className="relative flex items-center">
        <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return
            event.preventDefault()
            const pick = typed ?? results[0]?.emoji
            if (pick) onPick(pick)
          }}
          placeholder="Search or paste any emoji…"
          aria-label="Search emojis"
          className="h-8 w-full rounded-lg border border-muted/30 bg-background pr-2 pl-8 text-sm outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/5"
        />
      </label>

      {!search && (
        <div className="flex items-center justify-between">
          {EMOJI_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              title={category.label}
              aria-label={category.label}
              onClick={() => jumpTo(category.id)}
              className="flex size-8 items-center justify-center rounded-lg text-base opacity-70 transition-[opacity,background-color] hover:bg-foreground/5 hover:opacity-100"
            >
              {category.icon}
            </button>
          ))}
        </div>
      )}

      <div
        ref={gridRef}
        className="h-56 [scrollbar-width:thin] overflow-y-auto overscroll-contain pr-1"
      >
        {typed ? (
          <button
            type="button"
            onClick={() => onPick(typed)}
            className="flex w-full items-center gap-3 rounded-lg p-2 text-left text-sm transition-colors hover:bg-foreground/5"
          >
            <span className="text-3xl leading-none">{typed}</span>
            <span className="text-muted-foreground">
              React with{" "}
              <span className="font-medium text-foreground">{typed}</span>
              <span className="block text-[11px]">Press Enter</span>
            </span>
          </button>
        ) : search ? (
          results.length > 0 ? (
            <div className="grid grid-cols-8 gap-0.5">
              {results.map((entry) =>
                cell(entry.emoji, entry.keywords.split(" ")[0])
              )}
            </div>
          ) : (
            <p className="px-2 py-6 text-center text-xs text-muted-foreground">
              No match. Paste the emoji you want, or use your system emoji
              keyboard.
            </p>
          )
        ) : (
          EMOJI_CATEGORIES.map((category) => (
            <section
              key={category.id}
              data-category={category.id}
              className="scroll-mt-1"
            >
              <h3 className="sticky top-0 z-10 bg-popover/95 px-1 py-1 font-mono text-[10px] tracking-wider text-muted-foreground uppercase backdrop-blur">
                {category.label}
              </h3>
              <div className="grid grid-cols-8 gap-0.5 pb-2">
                {category.emojis.map((entry) =>
                  cell(entry.emoji, entry.keywords.split(" ")[0])
                )}
              </div>
            </section>
          ))
        )}
      </div>

      <p className="border-t border-muted/20 pt-1.5 text-center text-[10px] text-muted-foreground">
        Any emoji works: paste it, or press{" "}
        <kbd className="font-mono">⌃⌘Space</kbd> /{" "}
        <kbd className="font-mono">Win+.</kbd>
      </p>
    </div>
  )
}
