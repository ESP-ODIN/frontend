// Menu de tri de la marketplace.

"use client"

import {
  ArrowDownUp,
  Download,
  RefreshCw,
  Sparkles,
  Star,
  Target,
  type LucideIcon,
} from "lucide-react"

import type { MarketplaceSort } from "@/lib/agents/filters"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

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
    <Select<MarketplaceSort>
      value={value}
      onValueChange={(next) => next && onChange(next)}
      items={options.map((option) => ({
        value: option.id,
        label: option.label,
      }))}
    >
      <SelectTrigger
        aria-label="Sort agents"
        className="w-auto gap-2 rounded-full border-muted/40 bg-transparent pr-2.5 pl-3 hover:bg-muted/10"
      >
        <ArrowDownUp className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="text-muted-foreground">Sort by</span>
        <SelectValue className="font-medium" />
      </SelectTrigger>
      <SelectContent align="end" className="w-56">
        {options.map((option) => {
          const Icon = SORT_ICONS[option.id]
          return (
            <SelectItem
              key={option.id}
              value={option.id}
              className="group/sort items-center"
            >
              <Icon className="size-4 shrink-0 text-muted-foreground group-data-highlighted/sort:text-primary group-data-selected/sort:text-primary" />
              <SelectItemText>{option.label}</SelectItemText>
            </SelectItem>
          )
        })}
      </SelectContent>
    </Select>
  )
}
