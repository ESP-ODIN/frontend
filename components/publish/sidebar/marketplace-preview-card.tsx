// Aperçu de l'agent tel qu'il apparaîtra.

"use client"

import { Bookmark, Download, ThumbsUp } from "lucide-react"

import { API_GAPS } from "@/lib/api/gaps"

import { AgentIcon } from "@/components/agent/agent-icon"
import { AgentTypeBadge } from "@/components/agent/agent-type-badge"
import { Badge } from "@/components/ui/badge"
import { usePublishWizard } from "@/components/publish/wizard-context"
import { DevMark } from "@/components/dev/dev-mark"

export function MarketplacePreviewCard({ author }: { author: string | null }) {
  const { data } = usePublishWizard()
  const { package: pkg } = data

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-muted/40 bg-background-100 p-5 transition-all duration-300">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <AgentIcon name={pkg.name} />
          <div className="min-w-0">
            <p className="truncate font-mono text-sm font-bold text-foreground">
              {pkg.name || "my-agent"}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <p>
                by {author ?? "@you"}{" "}
                {!author?.startsWith("@") && (
                  <DevMark kind="missing" note={API_GAPS.publish.username} />
                )}
              </p>
              <AgentTypeBadge type={pkg.type} />
            </div>
          </div>
        </div>
        <Badge variant="outline" size="sm" className="shrink-0">
          {pkg.version || "0.1.0"}
        </Badge>
      </div>

      <p className="line-clamp-2 text-sm text-muted-foreground">
        {pkg.description || "Your description will appear here."}
      </p>

      {pkg.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {pkg.tags.map((tag) => (
            <Badge key={tag} size="sm">
              {tag}
            </Badge>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3 border-t border-muted/40 pt-3 font-mono text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <ThumbsUp className="size-3" />0
        </span>
        <span className="flex items-center gap-1">
          <Bookmark className="size-3" />0
        </span>
        <span className="flex items-center gap-1">
          <Download className="size-3" />0
        </span>
      </div>
    </div>
  )
}
