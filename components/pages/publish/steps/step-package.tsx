// Étape « Package » : identité de l'agent.

"use client"

import { API_GAPS } from "@/lib/api/gaps"

import { StepShell } from "@/components/pages/publish/steps/step-shell"
import { FormSection } from "@/components/pages/publish/steps/form-section"
import { PackageNameField } from "@/components/pages/publish/fields/package-name-field"
import { VersionField } from "@/components/pages/publish/fields/version-field"
import { DescriptionField } from "@/components/pages/publish/fields/description-field"
import { AgentTypeSelector } from "@/components/pages/publish/fields/agent-type-selector"
import { CategorySelect } from "@/components/pages/publish/fields/category-select"
import { TagsField } from "@/components/pages/publish/fields/tags-field"
import { ChangelogField } from "@/components/pages/publish/fields/changelog-field"
import { DevMark } from "@/components/dev/dev-mark"

export function StepPackage() {
  return (
    <StepShell
      title="Package"
      description="Your agent's identity, classification and release notes."
    >
      <FormSection title="Identity" table="package">
        <div className="grid gap-6 sm:grid-cols-2">
          <PackageNameField />
          <VersionField />
        </div>
        <DescriptionField />
      </FormSection>

      <FormSection title="Classification" table="package">
        <AgentTypeSelector />
        <CategorySelect />
        <TagsField />
      </FormSection>

      <FormSection
        title="Release notes"
        table="package"
        aside={<DevMark kind="missing" note={API_GAPS.publish.notStored} />}
      >
        <ChangelogField />
      </FormSection>
    </StepShell>
  )
}
