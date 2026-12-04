// Champ de la version.

"use client"

import { isSemverValid, isVersionNewer } from "@/lib/publish/validation"
import { API_GAPS } from "@/lib/api/gaps"

import { Input } from "@/components/ui/input"
import { FieldShell } from "@/components/pages/publish/fields/field-shell"
import { usePublishWizard } from "@/components/pages/publish/wizard-context"
import { DevMark } from "@/components/dev/dev-mark"

export function VersionField() {
  const { data, updateSection, target } = usePublishWizard()
  const value = data.package.version
  const previous = target?.previousVersion ?? null
  const error =
    value.length === 0
      ? undefined
      : !isSemverValid(value)
        ? "Expected format: 1.0.0"
        : previous && !isVersionNewer(value, previous)
          ? `Must be greater than the current version (${previous}).`
          : undefined

  return (
    <FieldShell
      id="version"
      label="Version"
      required
      trailing={<DevMark kind="missing" note={API_GAPS.publish.notStored} />}
      error={error}
      hint={
        error
          ? undefined
          : previous
            ? `Current version: ${previous}.`
            : "Semver, e.g. 1.0.0."
      }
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
