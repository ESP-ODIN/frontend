// Champ de la version.

"use client"

import { isSemverValid } from "@/lib/publish/validation"
import { API_GAPS } from "@/lib/api/gaps"

import { Input } from "@/components/ui/input"
import { FieldShell } from "@/components/publish/fields/field-shell"
import { usePublishWizard } from "@/components/publish/wizard-context"
import { DevMark } from "@/components/dev/dev-mark"

export function VersionField() {
  const { data, updateSection } = usePublishWizard()
  const value = data.package.version
  const error =
    value.length > 0 && !isSemverValid(value)
      ? "Expected format: 1.0.0"
      : undefined

  return (
    <FieldShell
      id="version"
      label="Version"
      required
      trailing={<DevMark kind="missing" note={API_GAPS.publish.notStored} />}
      error={error}
      hint={error ? undefined : "Semver, e.g. 1.0.0."}
    >
      <Input
        id="version"
        value={value}
        onChange={(event) =>
          updateSection("package", { version: event.target.value })
        }
        placeholder="1.0.0"
        className="font-mono"
        aria-invalid={Boolean(error)}
      />
    </FieldShell>
  )
}
