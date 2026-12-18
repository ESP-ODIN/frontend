// Mes publications pas encore en ligne : versions en revue, refusées, ou agents sans version.

import Link from "next/link"
import { CircleDashed, CircleX, Clock, Hourglass } from "lucide-react"

import type { Submission, SubmissionStatus } from "@/lib/agents/submissions"
import { getCategoryLabel } from "@/lib/agents/categories"
import { formatTimeAgo } from "@/lib/format/time-ago"
import { getRuntimeLabel, SECURITY_REVIEW } from "@/lib/publish/constants"
import {
  agentHref,
  agentTabHref,
  newVersionHref,
} from "@/lib/navigation/routes"
import { cn } from "@/lib/utils"
import { API_GAPS } from "@/lib/api/gaps"

import { AgentIcon } from "@/components/shared/agent/agent-icon"
import { AgentTypeBadge } from "@/components/shared/agent/agent-type-badge"
import { Button } from "@/components/ui/button"
import { DevMark } from "@/components/dev/dev-mark"

const STATUS: Record<
  SubmissionStatus,
  { label: string; icon: typeof Clock; className: string }
> = {
  pending_review: {
    label: "In review",
    icon: Hourglass,
    className:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  rejected: {
    label: "Rejected",
    icon: CircleX,
    className:
      "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-400",
  },
  draft: {
    label: "No version yet",
    icon: CircleDashed,
    className: "border-muted/40 bg-muted/10 text-muted-foreground",
  },
}

function SubmissionCard({ submission }: { submission: Submission }) {
  const status = STATUS[submission.status]

  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-muted/40 bg-background-100 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Link
          href={agentHref(submission.agentId)}
          className="flex min-w-0 items-center gap-3"
        >
          <AgentIcon
            name={submission.name}
            className="size-10 shrink-0 text-sm"
          />
          <div className="min-w-0">
            <p className="flex items-center gap-2">
              <span className="truncate font-mono text-sm font-bold text-foreground hover:underline">
                {submission.name}
              </span>
              {submission.version && (
                <span className="font-mono text-xs text-muted-foreground">
                  v{submission.version}
                </span>
              )}
              <AgentTypeBadge type={submission.type} />
            </p>
            <p className="text-xs text-muted-foreground">
              {getCategoryLabel(submission.category)} ·{" "}
              {getRuntimeLabel(submission.runtime)} ·{" "}
              {submission.version ? "submitted" : "created"}{" "}
              {formatTimeAgo(submission.submittedAt)}
            </p>
          </div>
        </Link>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
            status.className
          )}
        >
          <status.icon aria-hidden className="size-3.5" />
          {status.label}
        </span>
      </div>

      {submission.status === "pending_review" && (
        <>
          <ol className="grid gap-2 sm:grid-cols-2">
            {SECURITY_REVIEW.checks.map((check) => (
              <li
                key={check}
                className="flex items-center gap-2 rounded-lg border border-muted/30 px-3 py-2 text-sm"
              >
                <Clock
                  aria-hidden
                  className="size-3.5 shrink-0 text-muted-foreground"
                />
                <span className="min-w-0 flex-1 truncate text-foreground">
                  {check}
                </span>
                <span className="text-xs text-muted-foreground">Queued</span>
              </li>
            ))}
          </ol>
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            {submission.firstRelease
              ? "Your agent goes live on the marketplace once the review approves it."
              : "This version replaces the current one once the review approves it."}
            <DevMark kind="mock" note={API_GAPS.catalog.securityReview} />
          </p>
        </>
      )}

      {submission.status === "rejected" && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            The review refused this version. Fix the issues, then publish a new
            version.
          </p>
          <Button
            variant="outline"
            size="sm"
            render={
              <Link href={agentTabHref(submission.agentId, "changelog")} />
            }
          >
            See the versions
          </Button>
        </div>
      )}

      {submission.status === "draft" && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            The agent was created but no version reached the marketplace.
            Publish one to send it to review.
          </p>
          <Button
            size="sm"
            render={<Link href={newVersionHref(submission.agentId)} />}
          >
            Publish a version
          </Button>
        </div>
      )}
    </li>
  )
}

export function SubmissionsPanel({
  submissions,
}: {
  submissions: Submission[]
}) {
  if (submissions.length === 0) return null

  return (
    <section
      aria-labelledby="submissions-title"
      className="flex flex-col gap-3"
    >
      <h2 id="submissions-title" className="font-semibold text-foreground">
        Submissions
      </h2>
      <ul className="flex flex-col gap-3">
        {submissions.map((submission) => (
          <SubmissionCard key={submission.id} submission={submission} />
        ))}
      </ul>
    </section>
  )
}
