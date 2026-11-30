"use client"

import { useEffect, useState } from "react"
import { Popover } from "@base-ui/react/popover"
import { Plus, SmilePlus } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  loadReactions,
  QUICK_REACTIONS,
  toggleReaction,
  type PostReaction,
} from "@/lib/social/reactions"
import { EmojiPicker } from "@/components/community/emoji-picker"

/** État des réactions d'un post, partagé entre les pastilles et le bouton d'ajout. */
export function usePostReactions(postId: string) {
  const [reactions, setReactions] = useState<PostReaction[]>([])
  useEffect(() => setReactions(loadReactions(postId)), [postId])
  return {
    reactions,
    toggle: (emoji: string) => setReactions(toggleReaction(postId, emoji)),
  }
}

function reactionTitle({ emoji, count, reactedByMe }: PostReaction): string {
  if (!reactedByMe)
    return `${count} ${count === 1 ? "person" : "people"} reacted with ${emoji}`
  if (count === 1) return `You reacted with ${emoji} (click to remove)`
  const others = count - 1
  return `You and ${others} other${others === 1 ? "" : "s"} reacted with ${emoji} (click to remove)`
}

/** Pastilles « emoji + compteur » : cliquer ajoute ou retire sa propre réaction. */
export function ReactionChips({
  reactions,
  onToggle,
}: {
  reactions: PostReaction[]
  onToggle: (emoji: string) => void
}) {
  if (reactions.length === 0) return null
  return (
    <ul className="flex flex-wrap items-center gap-1.5" aria-label="Reactions">
      {reactions.map((reaction) => (
        <li
          key={reaction.emoji}
          className="animate-in duration-300 fade-in-0 zoom-in-75"
        >
          <button
            type="button"
            aria-pressed={reaction.reactedByMe}
            title={reactionTitle(reaction)}
            onClick={() => onToggle(reaction.emoji)}
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-sm transition-[background-color,border-color,transform] outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-90",
              reaction.reactedByMe
                ? "border-primary/40 bg-primary/10 hover:bg-primary/15"
                : "border-muted/30 bg-muted/5 hover:border-muted/50 hover:bg-foreground/5"
            )}
          >
            <span className="text-[15px] leading-none">{reaction.emoji}</span>
            <span
              key={reaction.count}
              className={cn(
                "fx-count-in font-mono text-xs tabular-nums",
                reaction.reactedByMe ? "text-primary" : "text-muted-foreground"
              )}
            >
              {reaction.count}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

/**
 * Bouton d'ajout : au survol (ou au clic), une barre de réactions rapides et un « + » qui ouvre
 * le sélecteur complet. Une fois le sélecteur ouvert, il ne se ferme plus au simple survol.
 */
export function AddReactionButton({
  reactions,
  onToggle,
}: {
  reactions: PostReaction[]
  onToggle: (emoji: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<"quick" | "full">("quick")
  const mine = new Set(
    reactions.filter((item) => item.reactedByMe).map((item) => item.emoji)
  )

  function pick(emoji: string) {
    onToggle(emoji)
    setOpen(false)
  }

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next, details) => {
        if (!next && mode === "full" && details.reason === "trigger-hover")
          return
        setOpen(next)
      }}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) setMode("quick")
      }}
    >
      <Popover.Trigger
        openOnHover
        delay={120}
        closeDelay={200}
        aria-label="Add a reaction"
        className={cn(
          "inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-xs text-muted-foreground transition-[color,background-color,transform] outline-none select-none hover:bg-foreground/5 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-90 data-popup-open:bg-foreground/5 data-popup-open:text-foreground [&_svg]:size-4"
        )}
      >
        <SmilePlus />
        <span className="hidden sm:inline">React</span>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner
          side="top"
          align="start"
          sideOffset={6}
          className="z-50 outline-none"
        >
          <Popover.Popup
            className={cn(
              "origin-(--transform-origin) border border-muted/40 bg-popover text-popover-foreground shadow-xl shadow-black/10 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-90 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
              mode === "quick" ? "rounded-full p-1" : "rounded-2xl p-2"
            )}
          >
            {mode === "quick" ? (
              <div
                role="group"
                aria-label="Quick reactions"
                className="flex items-center gap-0.5"
              >
                {QUICK_REACTIONS.map((item, i) => (
                  <button
                    key={item.emoji}
                    type="button"
                    aria-label={item.label}
                    aria-pressed={mine.has(item.emoji)}
                    title={item.label}
                    onClick={() => pick(item.emoji)}
                    style={{ animationDelay: `${i * 30}ms` }}
                    className={cn(
                      "flex size-8 animate-in items-center justify-center rounded-full text-lg leading-none transition-transform duration-200 fill-mode-both outline-none zoom-in-50 hover:-translate-y-1 hover:scale-125 focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-95",
                      mine.has(item.emoji) && "bg-primary/15"
                    )}
                  >
                    {item.emoji}
                  </button>
                ))}
                <span aria-hidden className="mx-0.5 h-5 w-px bg-muted/40" />
                <button
                  type="button"
                  aria-label="More emojis"
                  title="More emojis"
                  onClick={() => setMode("full")}
                  style={{ animationDelay: `${QUICK_REACTIONS.length * 30}ms` }}
                  className="flex size-8 animate-in items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] duration-200 fill-mode-both outline-none zoom-in-50 hover:bg-foreground/5 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-95"
                >
                  <Plus className="size-4" />
                </button>
              </div>
            ) : (
              <EmojiPicker selected={mine} onPick={pick} />
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
