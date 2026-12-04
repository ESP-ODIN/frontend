// Commande d'installation, note en étoiles, save et share.

"use client"

import Link from "next/link"
import { Bookmark, Share2 } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { API_GAPS } from "@/lib/api/gaps"
import { formatCompactCount } from "@/lib/format/count"

import { useSavedAgent } from "@/hooks/use-saved-agent"
import { composePostHref } from "@/lib/navigation/routes"

import { ActionButton } from "@/components/pages/agent-detail/install-bar/action-button"
import { RateButton } from "@/components/pages/agent-detail/install-bar/rate-button"
import { DevMark } from "@/components/dev/dev-mark"
import { CopyCommand } from "@/components/shared/motion/copy-command"
import { useExplosion } from "@/components/shared/motion/explosion-burst"

type AgentInstallBarProps = {
  agent: Agent
  viewerId: string | null
}

const SAVE_COLORS = ["#e85d04", "#ffb35c", "#ffd8a8", "#fbbf24"]

const PILL =
  "rounded-full border border-border bg-input/30 transition-[border-color,box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md hover:shadow-black/5"

export function AgentInstallBar({ agent, viewerId }: AgentInstallBarProps) {
  const { saved, toggle } = useSavedAgent(agent.id, viewerId !== null)
  const save = useExplosion<HTMLSpanElement>()
  const savesCount = formatCompactCount(
    (agent.saves_count ?? 0) + (saved ? 1 : 0)
  )

  function handleSave() {
    save.explode(
      saved ? { mode: "implode" } : { colors: SAVE_COLORS, count: 12 }
    )
    toggle()
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <CopyCommand
        command={`odin install ${agent.name}`}
        className="max-w-full overflow-x-auto border-white/10 bg-[#14110C] hover:border-white/25"
      />

      <RateButton
        agentId={agent.id}
        viewerId={viewerId}
        className={`${PILL} inline-flex h-9 items-center gap-2 pr-2 pl-3.5 text-sm`}
      />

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
        href={composePostHref(agent.name)}
        className={`${PILL} inline-flex h-9 items-center gap-1.5 px-3.5 text-sm font-medium text-foreground/80 hover:text-foreground`}
      >
        <Share2 className="size-4" />
        Share
      </Link>

      <DevMark kind="mock" note={API_GAPS.catalog.savedAgents} />
    </div>
  )
}
