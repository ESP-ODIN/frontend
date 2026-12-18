// Résultat de la publication.

"use client"

import Link from "next/link"
import { AlertCircle, AlertTriangle, Loader2, ShieldCheck } from "lucide-react"

import type { PublishSecurityStatus } from "@/lib/api/catalog/publish"
import { ACCOUNT_ROUTES, ROUTES, agentHref } from "@/lib/navigation/routes"

import { Button } from "@/components/ui/button"
import { usePublishWizard } from "@/components/pages/publish/wizard-context"

const SECURITY_MESSAGES: Record<PublishSecurityStatus["status"], string> = {
  submitted: "The security analysis has started.",
  unavailable:
    "The security service couldn't be reached: the version stays pending until the analysis runs again.",
  skipped:
    "The security analysis isn't set up on this server: the version stays pending review.",
}

export function PublishResult() {
  const { submission, setSubmission, target } = usePublishWizard()

  if (submission.status === "loading") {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Sending...
      </div>
    )
  }

  if (submission.status === "success") {
    return (
      <div className="fx-pop flex flex-col items-center gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-6 text-center">
        <ShieldCheck className="size-8 text-primary" />
        <p className="font-heading text-lg font-bold text-foreground">
          {target
            ? `Version ${submission.version} submitted!`
            : "Agent submitted!"}
        </p>
        <p className="text-sm text-muted-foreground">
          <span className="font-mono text-foreground">
            {submission.name}@{submission.version}
          </span>{" "}
          is pending review: it will show up on the marketplace once it&apos;s
          approved.{" "}
          {SECURITY_MESSAGES[submission.security.status] ??
            submission.security.message}
        </p>
        {submission.notices.length > 0 && (
          <ul className="flex flex-col gap-1 text-left">
            {submission.notices.map((notice) => (
              <li
                key={notice}
                className="flex items-start gap-2 text-xs text-muted-foreground"
              >
                <AlertTriangle className="mt-0.5 size-3 shrink-0 text-primary" />
                {notice}
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            render={<Link href={ACCOUNT_ROUTES.dashboard} />}
            className="rounded-lg"
          >
            Track the review
          </Button>
          <Button
            variant="outline"
            render={<Link href={agentHref(submission.id)} />}
            className="rounded-lg"
          >
            View the agent page
          </Button>
          <Button
            variant="outline"
            render={<Link href={ROUTES.marketplace} />}
            className="rounded-lg"
          >
            Back to the marketplace
          </Button>
        </div>
      </div>
    )
  }

  if (submission.status === "error") {
    return (
      <div className="flex flex-col items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
        <div className="flex items-center gap-2 text-destructive">
          <AlertCircle className="size-4" />
          <p className="text-sm font-medium">{submission.message}</p>
        </div>
        <Button
          variant="outline"
          className="rounded-lg"
          onClick={() => setSubmission({ status: "idle" })}
        >
          Try again
        </Button>
      </div>
    )
  }

  return null
}
