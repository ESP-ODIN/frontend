// Choix de la catégorie.

"use client"

import { categories, type CategoryId } from "@/lib/agents/categories"

import { FieldShell } from "@/components/pages/publish/fields/field-shell"
import { SelectInput } from "@/components/shared/forms/select-input"
import { usePublishWizard } from "@/components/pages/publish/wizard-context"

export function CategorySelect() {
  const { data, updateSection } = usePublishWizard()

  return (
    <FieldShell id="category" label="Category" required>
      <SelectInput
        id="category"
        value={data.package.category}
        onChange={(value) =>
          updateSection("package", { category: value as CategoryId })
        }
        options={categories.map((category) => ({
          value: category.slug,
          label: category.label,
        }))}
        placeholder="Select a category"
      />
    </FieldShell>
  )
}
