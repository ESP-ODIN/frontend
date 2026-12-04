// Formulaire de publication en étapes.

"use client"

import type { PublishDraft } from "@/lib/publish/url-state"
import type { VersionTarget } from "@/lib/publish/new-version"

import {
  PublishWizardProvider,
  usePublishWizard,
} from "@/components/pages/publish/wizard-context"
import { StepperNav } from "@/components/pages/publish/stepper-nav"
import { StepSource } from "@/components/pages/publish/steps/step-source"
import { StepPackage } from "@/components/pages/publish/steps/step-package"
import { StepRun } from "@/components/pages/publish/steps/step-run"
import { StepPermissions } from "@/components/pages/publish/steps/step-permissions"
import { StepReview } from "@/components/pages/publish/steps/step-review"
import { WizardSidebar } from "@/components/pages/publish/sidebar/wizard-sidebar"

function WizardSteps() {
  const { currentStepId } = usePublishWizard()

  switch (currentStepId) {
    case "source":
      return <StepSource />
    case "package":
      return <StepPackage />
    case "run":
      return <StepRun />
    case "permissions":
      return <StepPermissions />
    case "review":
      return <StepReview />
  }
}

export function PublishWizard({
  initialDraft,
  target = null,
  author,
}: {
  initialDraft: PublishDraft | null
  target?: VersionTarget | null
  author: string | null
}) {
  return (
    <PublishWizardProvider initialDraft={initialDraft} target={target}>
      <div className="flex flex-col gap-8">
        <StepperNav />
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1 rounded-3xl border border-muted/40 bg-background-100 p-6 sm:p-8">
            <WizardSteps />
          </div>
          <WizardSidebar author={author} />
        </div>
      </div>
    </PublishWizardProvider>
  )
}
