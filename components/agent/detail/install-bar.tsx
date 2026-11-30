// Commande d'installation et boutons like, dislike, save.

"use client"

import Link from "next/link"
import { Bookmark, Share2, ThumbsDown, ThumbsUp } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { formatCompactCount } from "@/lib/format/count"
import { useAgentInteractions } from "@/hooks/use-agent-interactions"
import { API_GAPS } from "@/lib/api/gaps"
import { shareAgentHref } from "@/lib/navigation/routes"

import { CopyCommand } from "@/components/motion/copy-command"
import { ActionButton } from "@/components/agent/detail/action-button"
import { useExplosion } from "@/components/motion/explosion-burst"
import { DevMark } from "@/components/dev/dev-mark"

type AgentInstallBarProps = {
  agent: Agent
  isLoggedIn: boolean
}

const SAVE_COLORS = ["#e85d04", "#ffb35c", "#ffd8a8", "#fbbf24"]

const PILL =
  "rounded-full border border-border bg-input/30 transition-[border-color,box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md hover:shadow-black/5"

export function AgentInstallBar({ agent, isLoggedIn }: AgentInstallBarProps) {
  const { liked, disliked, saved, toggleLike, toggleDislike, toggleSave } =
    useAgentInteractions(agent.id, isLoggedIn)
  const like = useExplosion<HTMLSpanElement>()
  const dislike = useExplosion<HTMLSpanElement>()
  const save = useExplosion<HTMLSpanElement>()

  const likesCount = formatCompactCount(
    (agent.likes_count ?? 0) + (liked ? 1 : 0)
  )
  const savesCount = formatCompactCount(
    (agent.saves_count ?? 0) + (saved ? 1 : 0)
  )

  function handleLike() {
    like.explode(liked ? { mode: "implode" } : {})
    toggleLike()
  }

  function handleDislike() {
    dislike.explode({ mode: "implode", count: 8 })
    toggleDislike()
  }

  function handleSave() {
    save.explode(
      saved ? { mode: "implode" } : { colors: SAVE_COLORS, count: 12 }
    )
    toggleSave()
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <CopyCommand
        command={`odin install ${agent.name}`}
        className="max-w-full overflow-x-auto border-white/10 bg-[#14110C] hover:border-white/25"
      />

      <div
        role="group"
        aria-label="Rate this agent"
        className={`${PILL} inline-flex items-center ${liked ? "border-primary/50" : ""}`}
      >
        <span ref={like.containerRef} className="relative inline-flex">
          <ActionButton
            icon={ThumbsUp}
            label="Like"
            count={likesCount}
            pressed={liked}
            onClick={handleLike}
            iconAnimation="fx-icon-like"
            iconHover="group-hover/action:-translate-y-0.5 group-hover/action:-rotate-12"
            pressedClassName="bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
            className="h-[34px] rounded-r-none pr-3"
          />
        </span>
        <span aria-hidden className="h-5 w-px bg-border" />
        <span ref={dislike.containerRef} className="relative inline-flex">
          <ActionButton
            icon={ThumbsDown}
            aria-label="Dislike"
            pressed={disliked}
            onClick={handleDislike}
            iconAnimation="fx-icon-dislike"
            iconHover="group-hover/action:translate-y-0.5 group-hover/action:rotate-12"
            pressedClassName="bg-foreground/10 text-foreground hover:bg-foreground/15"
            className="h-[34px] rounded-l-none pr-3.5 pl-3"
          />
        </span>
      </div>

      <span ref={save.containerRef} className="relative inline-flex">
        <ActionButton
          icon={Bookmark}
          label={saved ? "Saved" : "Save"}
          count={savesCount}
          pressed={saved}
          onClick={handleSave}
          iconAnimation="fx-icon-save"
          iconHover="group-hover/action:-translate-y-0.5"
          pressedClassName="border-primary/50 bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
          className={PILL}
        />
      </span>

      <Link
        href={shareAgentHref(agent.name)}
        className={`${PILL} inline-flex h-9 items-center gap-1.5 px-3.5 text-sm font-medium text-foreground/80 hover:text-foreground`}
      >
        <Share2 className="size-4" />
        Share
      </Link>

      <DevMark kind="mock" note={API_GAPS.catalog.agentInteractions} />
    </div>
  )
}
