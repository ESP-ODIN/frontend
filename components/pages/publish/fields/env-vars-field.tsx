// Champ des variables d'environnement.

"use client"

import { isEnvVarNameValid } from "@/lib/publish/validation"

import { StringListField } from "@/components/pages/publish/fields/string-list-field"
import { usePublishWizard } from "@/components/pages/publish/wizard-context"

export function EnvVarsField() {
  const { data, updateSection } = usePublishWizard()

  return (
    <StringListField
      id="env-vars"
      label="Required environment variables"
      hint="The variable name only, e.g. OPENAI_API_KEY."
      placeholder="OPENAI_API_KEY"
      items={data.permissions.env}
      onChange={(env) => updateSection("permissions", { env })}
      validate={isEnvVarNameValid}
      invalidHint="Uppercase letters, digits and underscores only."
    />
  )
}
