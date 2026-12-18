// Commande d'installation, note en étoiles, save, téléchargement et share.

"use client"

import { useState } from "react"
import Link from "next/link"
import { Bookmark, Download, Share2 } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { downloadAgentAction } from "@/lib/agents/agent-actions"

import { useSavedAgent } from "@/hooks/use-saved-agent"
import { composePostHref } from "@/lib/navigation/routes"

import { ActionButton } from "@/components/pages/agent-detail/install-bar/action-button"
import { RateButton } from "@/components/pages/agent-detail/install-bar/rate-button"
import { CopyCommand } from "@/components/shared/motion/copy-command"
import { useExplosion } from "@/components/shared/motion/explosion-burst"

type AgentInstallBarProps = {
  agent: Agent
  viewerId: string | null
  saved: boolean
  myRating: number
}

const SAVE_COLORS = ["#e85d04", "#ffb35c", "#ffd8a8", "#fbbf24"]

const PILL =
  "rounded-full border border-border bg-input/30 transition-[border-color,box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md hover:shadow-black/5"

export function AgentInstallBar({
  agent,
  viewerId,
  saved: initialSaved,
  myRating,
}: AgentInstallBarProps) {
  const { saved, toggle, error } = useSavedAgent(
    agent.id,
    viewerId !== null,
    initialSaved
  )
  const save = useExplosion<HTMLSpanElement>()
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState<string | null>(null)

  function handleSave() {
    save.explode(
      saved ? { mode: "implode" } : { colors: SAVE_COLORS, count: 12 }
    )
    toggle()
  }

  async function handleDownload() {
    if (!agent.version) return
    setDownloading(true)
    setDownloadError(null)
    const result = await downloadAgentAction(agent.name, agent.version)
    setDownloading(false)
    if (result.ok) window.location.assign(result.data)
    else setDownloadError(result.error)
  }

  const message = error ?? downloadError

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <CopyCommand
          command={`odin install ${agent.name}`}
          className="max-w-full overflow-x-auto border-white/10 bg-[#14110C] hover:border-white/25"
        />

        <RateButton
          agentId={agent.id}
          viewerId={viewerId}
          myRating={myRating}
          className={`${PILL} inline-flex h-9 items-center gap-2 pr-2 pl-3.5 text-sm`}
        />

        <span ref={save.containerRef} className="relative inline-flex">
          <ActionButton
            icon={Bookmark}
            label={saved ? "Saved" : "Save"}
            pressed={saved}
            onClick={handleSave}
            iconAnimation="fx-icon-save"
            iconHover="group-hover/action:-translate-y-0.5"
            pressedClassName="border-primary/50 bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
            className={PILL}
          />
        </span>

        {agent.version && (
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            title={`Download the source archive of v${agent.version}`}
            className={`${PILL} inline-flex h-9 items-center gap-1.5 px-3.5 text-sm font-medium text-foreground/80 hover:text-foreground disabled:opacity-60`}
          >
            <Download className="size-4" />
            {downloading ? "Preparing…" : "Download"}
          </button>
        )}

        <Link
          href={composePostHref(agent.name)}
          className={`${PILL} inline-flex h-9 items-center gap-1.5 px-3.5 text-sm font-medium text-foreground/80 hover:text-foreground`}
        >
          <Share2 className="size-4" />
          Share
        </Link>
      </div>
      {message && (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      )}
    </div>
  )
}
