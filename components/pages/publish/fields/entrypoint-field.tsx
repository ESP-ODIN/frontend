// Champ du point d'entrée.

"use client"

import { API_GAPS } from "@/lib/api/gaps"

import { Input } from "@/components/ui/input"
import { FieldShell } from "@/components/pages/publish/fields/field-shell"
import { usePublishWizard } from "@/components/pages/publish/wizard-context"
import { DevMark } from "@/components/dev/dev-mark"

export function EntrypointField() {
  const { data, updateSection } = usePublishWizard()

  return (
    <FieldShell
      id="entrypoint"
      label="Entrypoint"
      required
      trailing={<DevMark kind="missing" note={API_GAPS.publish.notStored} />}
      hint="Startup file, e.g. main.py."
    >
      <Input
        id="entrypoint"
        value={data.run.entrypoint}
        onChange={(event) =>
          updateSection("run", { entrypoint: event.target.value })
        }
        placeholder="main.py"
        className="font-mono"
      />
    </FieldShell>
  )
}
