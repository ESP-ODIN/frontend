// Choix de l'accès au système de fichiers.

"use client"

import { FILESYSTEM_ACCESS_OPTIONS } from "@/lib/publish/constants"
import type { FilesystemAccess } from "@/lib/publish/types"

import { FieldShell } from "@/components/publish/fields/field-shell"
import { SelectInput } from "@/components/publish/fields/select-input"
import { usePublishWizard } from "@/components/publish/wizard-context"

export function FilesystemAccessSelect() {
  const { data, updateSection } = usePublishWizard()

  return (
    <FieldShell id="filesystem-access" label="Filesystem access">
      <SelectInput
        id="filesystem-access"
        value={data.permissions.filesystem}
        onChange={(value) =>
          updateSection("permissions", {
            filesystem: value as FilesystemAccess,
          })
        }
        options={FILESYSTEM_ACCESS_OPTIONS.map((option) => ({
          value: option.id,
          label: option.label,
        }))}
      />
    </FieldShell>
  )
}
