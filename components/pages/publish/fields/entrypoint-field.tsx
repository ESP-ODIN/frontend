// Champ du point d'entrée.

"use client"

import { Input } from "@/components/ui/input"
import { FieldShell } from "@/components/pages/publish/fields/field-shell"
import { usePublishWizard } from "@/components/pages/publish/wizard-context"

export function EntrypointField() {
  const { data, updateSection } = usePublishWizard()

  return (
    <FieldShell
      id="entrypoint"
      label="Entrypoint"
      required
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
