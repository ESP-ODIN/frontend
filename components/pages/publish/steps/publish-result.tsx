// Résultat de la publication.

"use client"

import Link from "next/link"
import { AlertCircle, Loader2, ShieldCheck } from "lucide-react"

import { SECURITY_REVIEW } from "@/lib/publish/constants"
import { ACCOUNT_ROUTES, ROUTES, agentHref } from "@/lib/navigation/routes"

import { Button } from "@/components/ui/button"
import { usePublishWizard } from "@/components/pages/publish/wizard-context"

export function PublishResult() {
  const { submission, setSubmission } = usePublishWizard()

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
          Agent submitted!
        </p>
        <p className="text-sm text-muted-foreground">
          <span className="font-mono text-foreground">{submission.name}</span>{" "}
          is going through security review (about{" "}
          {SECURITY_REVIEW.estimatedDuration}). You&apos;ll get an email as soon
          as it&apos;s published, or if an issue is found.
        </p>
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
