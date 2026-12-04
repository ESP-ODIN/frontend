// Champ des arguments de lancement.

"use client"

import { API_GAPS } from "@/lib/api/gaps"

import { StringListField } from "@/components/pages/publish/fields/string-list-field"
import { usePublishWizard } from "@/components/pages/publish/wizard-context"
import { DevMark } from "@/components/dev/dev-mark"

export function ArgsField() {
  const { data, updateSection } = usePublishWizard()

  return (
    <StringListField
      id="args"
      label="Expected arguments"
      trailing={<DevMark kind="missing" note={API_GAPS.publish.notStored} />}
      hint="One argument per line, e.g. --config."
      placeholder="--config"
      items={data.run.args}
      onChange={(args) => updateSection("run", { args })}
    />
  )
}
