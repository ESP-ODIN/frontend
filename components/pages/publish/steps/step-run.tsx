// Étape « Run » : runtime et lancement.

"use client"

import { StepShell } from "@/components/pages/publish/steps/step-shell"
import { FormSection } from "@/components/pages/publish/steps/form-section"
import { RuntimeSelect } from "@/components/pages/publish/fields/runtime-select"
import { EntrypointField } from "@/components/pages/publish/fields/entrypoint-field"
import { ArgsField } from "@/components/pages/publish/fields/args-field"

export function StepRun() {
  return (
    <StepShell title="Run" description="How Odin starts your agent.">
      <FormSection title="Launch" table="run">
        <div className="grid gap-6 sm:grid-cols-2">
          <RuntimeSelect />
          <EntrypointField />
        </div>
        <ArgsField />
      </FormSection>
    </StepShell>
  )
}
