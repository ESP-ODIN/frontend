// Menu de tri commun (marketplace, portfolio d'un profil…).

"use client"

import { ArrowDownUp, type LucideIcon } from "lucide-react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type SortOption<T extends string> = {
  id: T
  label: string
  icon?: LucideIcon
}

type SortSelectProps<T extends string> = {
  value: T
  options: SortOption<T>[]
  onChange: (value: T) => void
  ariaLabel?: string
}

export function SortSelect<T extends string>({
  value,
  options,
  onChange,
  ariaLabel = "Sort",
}: SortSelectProps<T>) {
  return (
    <Select<T>
      value={value}
      onValueChange={(next) => next && onChange(next)}
      items={options.map((option) => ({
        value: option.id,
        label: option.label,
      }))}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        className="w-auto gap-2 rounded-full border-muted/40 bg-transparent pr-2.5 pl-3 hover:bg-muted/10"
      >
        <ArrowDownUp className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="hidden text-muted-foreground sm:inline">Sort by</span>
        <SelectValue className="font-medium" />
      </SelectTrigger>
      <SelectContent align="end" className="w-56">
        {options.map((option) => (
          <SelectItem
            key={option.id}
            value={option.id}
            className="group/sort items-center"
          >
            {option.icon && (
              <option.icon className="size-4 shrink-0 text-muted-foreground group-data-highlighted/sort:text-primary group-data-selected/sort:text-primary" />
            )}
            <SelectItemText>{option.label}</SelectItemText>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
