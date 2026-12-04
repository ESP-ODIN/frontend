// Menu de tri de la marketplace.

"use client"

import {
  Download,
  RefreshCw,
  Sparkles,
  Star,
  Target,
  type LucideIcon,
} from "lucide-react"

import type { MarketplaceSort } from "@/lib/agents/filters"

import { SortSelect as BaseSortSelect } from "@/components/shared/forms/sort-select"

const SORT_ICONS: Record<MarketplaceSort, LucideIcon> = {
  relevance: Target,
  installs: Download,
  newest: Sparkles,
  rating: Star,
  updated: RefreshCw,
}

type SortSelectProps = {
  value: MarketplaceSort
  options: { id: MarketplaceSort; label: string }[]
  onChange: (value: MarketplaceSort) => void
}

export function SortSelect({ value, options, onChange }: SortSelectProps) {
  return (
    <BaseSortSelect
      value={value}
      options={options.map((option) => ({
        ...option,
        icon: SORT_ICONS[option.id],
      }))}
      onChange={onChange}
      ariaLabel="Sort agents"
    />
  )
}
