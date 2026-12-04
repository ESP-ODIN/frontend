// Étape de revue et envoi de la publication.

"use client"

import { useMemo, useState } from "react"
import { Rocket } from "lucide-react"

import { publishAgentAction, publishVersionAction } from "@/lib/publish/actions"
import { addSubmission } from "@/lib/api/catalog/submissions"
import { MANIFEST_SOURCE_OPTIONS, WIZARD_STEPS } from "@/lib/publish/constants"
import {
  buildManifest,
  stringifyManifestToml,
} from "@/lib/publish/manifest-toml"
import { API_GAPS } from "@/lib/api/gaps"

import { Button } from "@/components/ui/button"
import { StepShell } from "@/components/pages/publish/steps/step-shell"
import { ReviewSection } from "@/components/pages/publish/steps/review-section"
import { ManifestPreview } from "@/components/pages/publish/steps/manifest-preview"
import { PublishResult } from "@/components/pages/publish/steps/publish-result"
import { SecurityReviewDialog } from "@/components/pages/publish/steps/security-review-dialog"
import { usePublishWizard } from "@/components/pages/publish/wizard-context"
import { DevMark } from "@/components/dev/dev-mark"

export function StepReview() {
  const { data, target, stepValidity, submission, setSubmission } =
    usePublishWizard()
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false)

  const manifest = useMemo(() => buildManifest(data), [data])
  const toml = useMemo(() => stringifyManifestToml(manifest), [manifest])

  const sourceLabel =
    MANIFEST_SOURCE_OPTIONS.find((option) => option.id === data.source.kind)
      ?.label ?? "—"
  const canPublish = WIZARD_STEPS.every((step) => stepValidity[step.id])

  async function handlePublish() {
    setSubmission({ status: "loading" })
    try {
      const result = target
        ? await publishVersionAction(target.id, manifest)
        : await publishAgentAction(manifest)
      if (result.ok) {
        const { name, version, type, category } = manifest.package
        addSubmission({
          name,
          version,
          type,
          category,
          runtime: manifest.run.runtime,
        })
        setIsReviewDialogOpen(true)
      }
      setSubmission(
        result.ok
          ? { status: "success", id: result.id, name: result.name }
          : { status: "error", message: result.error }
      )
    } catch {
      setSubmission({
        status: "error",
        message: "Network error. Please try again later.",
      })
    }
  }

  return (
    <StepShell
      title="Summary"
      description="The manifest generated from the form. This is what will be stored on publication."
      footer={
        submission.status === "success" ? null : (
          <span className="flex items-center gap-3">
            <Button
              type="button"
              icon={Rocket}
              disabled={!canPublish || submission.status === "loading"}
              onClick={handlePublish}
              className="rounded-lg"
            >
              {target
                ? `Publish v${data.package.version || "…"}`
                : "Publish the agent"}
            </Button>
          </span>
        )
      }
    >
      <ManifestPreview toml={toml} />

      <ReviewSection
        title="Submission"
        rows={[
          {
            label: "Source",
            value: (
              <span className="inline-flex items-center gap-2">
                {sourceLabel}
                <DevMark kind="missing" note={API_GAPS.publish.notStored} />
              </span>
            ),
          },
          {
            label: "README",
            value: (
              <span className="inline-flex items-center gap-2">
                <span>
                  <span className="font-mono">{manifest.package.readme}</span>{" "}
                  read from the repository
                </span>
                <DevMark kind="mock" note={API_GAPS.publish.readme} />
              </span>
            ),
          },
        ]}
      />

      {submission.status !== "idle" && <PublishResult />}
      {submission.status === "success" && (
        <SecurityReviewDialog
          open={isReviewDialogOpen}
          onOpenChange={setIsReviewDialogOpen}
          name={submission.name}
        />
      )}
    </StepShell>
  )
}
