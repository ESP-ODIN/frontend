// Étape « Permissions ».

"use client"

import { API_GAPS } from "@/lib/api/gaps"

import { StepShell } from "@/components/pages/publish/steps/step-shell"
import { FormSection } from "@/components/pages/publish/steps/form-section"
import { InternetAccessToggle } from "@/components/pages/publish/fields/internet-access-toggle"
import { FilesystemAccessSelect } from "@/components/pages/publish/fields/filesystem-access-select"
import { TerminalAccessSelect } from "@/components/pages/publish/fields/terminal-access-select"
import { EnvVarsField } from "@/components/pages/publish/fields/env-vars-field"
import { PermissionSummary } from "@/components/pages/publish/fields/permission-summary"
import { usePublishWizard } from "@/components/pages/publish/wizard-context"
import { DevMark } from "@/components/dev/dev-mark"

export function StepPermissions() {
  const { data } = usePublishWizard()

  return (
    <StepShell
      title="Permissions"
      description="The access your agent requires, declared explicitly."
    >
      <FormSection
        title="System access"
        table="permissions"
        aside={<DevMark kind="missing" note={API_GAPS.publish.notStored} />}
      >
        <InternetAccessToggle />
        <FilesystemAccessSelect />
        <EnvVarsField />
      </FormSection>

      <FormSection
        title="Terminal"
        table="permissions.terminal"
        aside={<DevMark kind="missing" note={API_GAPS.publish.notStored} />}
      >
        <TerminalAccessSelect />
      </FormSection>

      <div className="flex flex-col gap-2 rounded-2xl border border-muted/40 bg-muted/5 p-4">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Summary
        </p>
        <PermissionSummary permissions={data.permissions} />
      </div>
    </StepShell>
  )
}
