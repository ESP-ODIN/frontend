import { BadgeCheck, Boxes, Download, TrendingUp } from "lucide-react"

import type { CreatorStats as Stats } from "@/lib/profiles/creator"
import { getCategoryLabel } from "@/lib/data/categories"
import { AGENT_TYPE_OPTIONS } from "@/lib/publish/constants"
import { formatCompactCount } from "@/lib/format/count"

type CreatorStatsProps = {
  stats: Stats
}

/** Statistiques globales d'un créateur : chiffres clés, puis répartition par type et catégorie. */
export function CreatorStats({ stats }: CreatorStatsProps) {
  const tiles = [
    {
      icon: Boxes,
      label: stats.agentsCount === 1 ? "Agent" : "Agents",
      value: String(stats.agentsCount),
    },
    {
      icon: Download,
      label: "Total installs",
      value: formatCompactCount(stats.installs),
    },
    {
      icon: TrendingUp,
      label: "Avg. installs / agent",
      value: formatCompactCount(stats.averageInstalls),
    },
    {
      icon: BadgeCheck,
      label: stats.officialPicks === 1 ? "Official pick" : "Official picks",
      value: String(stats.officialPicks),
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((tile) => (
          <div
            key={tile.label}
            className="flex flex-col gap-1 rounded-2xl border border-muted/40 bg-background-100 p-4"
          >
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <tile.icon aria-hidden className="size-3.5 text-primary" />
              {tile.label}
            </dt>
            <dd className="font-mono text-2xl font-bold text-foreground tabular-nums">
              {tile.value}
            </dd>
          </div>
        ))}
      </dl>

      <ul
        aria-label="Agents by type and category"
        className="flex flex-wrap gap-2 text-sm"
      >
        {stats.types.map((type) => {
          const option = AGENT_TYPE_OPTIONS.find((item) => item.id === type.id)
          if (!option) return null
          return (
            <li
              key={type.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-muted/40 px-3 py-1 text-muted-foreground"
            >
              <option.icon aria-hidden className="size-3.5 text-primary" />
              {type.count} {option.label.toLowerCase()}
            </li>
          )
        })}
        {stats.categories.map((category) => (
          <li
            key={category.id}
            className="inline-flex items-center gap-1.5 rounded-full bg-muted/10 px-3 py-1 text-muted-foreground"
          >
            {getCategoryLabel(category.id)}
            <span className="font-mono text-xs text-foreground">
              {category.count}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
