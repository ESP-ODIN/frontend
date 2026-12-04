// Colonne latérale du formulaire de publication.

import { MarketplacePreviewCard } from "@/components/pages/publish/sidebar/marketplace-preview-card"
import { ChecklistPanel } from "@/components/pages/publish/sidebar/checklist-panel"

export function WizardSidebar({ author }: { author: string | null }) {
  return (
    <aside className="flex w-full flex-col gap-6 lg:sticky lg:top-28 lg:w-80 lg:shrink-0">
      <MarketplacePreviewCard author={author} />
      <ChecklistPanel />
    </aside>
  )
}
