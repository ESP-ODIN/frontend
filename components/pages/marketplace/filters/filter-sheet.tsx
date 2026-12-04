// Filtres de la marketplace en panneau, sur mobile.

"use client"

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { SlidersHorizontal, X } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import type { MarketplaceFilters } from "@/lib/agents/filters"

import { Button } from "@/components/ui/button"
import { FilterBar } from "@/components/pages/marketplace/filters/filter-bar"

type FilterSheetProps = {
  agents: Agent[]
  matchingAgents: Agent[]
  filters: MarketplaceFilters
  onChange: (next: MarketplaceFilters) => void
  activeCount: number
}

export function FilterSheet({
  agents,
  matchingAgents,
  filters,
  onChange,
  activeCount,
}: FilterSheetProps) {
  return (
    <DialogPrimitive.Root>
      <DialogPrimitive.Trigger
        render={
          <Button
            variant="outline"
            icon={SlidersHorizontal}
            className="w-full justify-center rounded-lg bg-transparent lg:hidden"
          >
            Filtrer{activeCount > 0 && ` · ${activeCount}`}
          </Button>
        }
      />

      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Popup className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85vh] flex-col overflow-hidden rounded-t-3xl border-t border-muted/40 bg-popover text-popover-foreground shadow-2xl outline-none lg:hidden data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-bottom data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-bottom">
          <div className="flex shrink-0 items-center justify-between border-b border-muted/40 px-5 py-4">
            <DialogPrimitive.Title className="text-base font-bold text-foreground">
              Filter agents
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              render={
                <button
                  type="button"
                  aria-label="Close"
                  className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted/10 hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              }
            />
          </div>
          <DialogPrimitive.Description className="sr-only">
            Filter agents by type, runtime and update date
          </DialogPrimitive.Description>

          <div className="flex-1 overflow-y-auto px-5 py-5">
            <FilterBar
              className="w-full"
              agents={agents}
              matchingAgents={matchingAgents}
              filters={filters}
              onChange={onChange}
            />
          </div>

          <div className="shrink-0 border-t border-muted/40 p-4">
            <DialogPrimitive.Close
              render={<Button className="w-full rounded-lg" size="lg" />}
            >
              Show results
            </DialogPrimitive.Close>
          </div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
