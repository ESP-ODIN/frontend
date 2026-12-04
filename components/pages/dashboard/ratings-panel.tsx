// Panneau des avis du dashboard : note moyenne et nombre d'avis par agent sur la période.

import { Star } from "lucide-react"

import { averageRating, sliceRange, sumBy } from "@/lib/dashboard/analytics"
import type { AgentAnalytics } from "@/lib/dashboard/types"
import { API_GAPS } from "@/lib/api/gaps"

import { formatNumber } from "@/components/pages/dashboard/charts/chart-types"
import { DevMark } from "@/components/dev/dev-mark"

const MAX_RATING = 5

type RatingsPanelProps = {
  analytics: AgentAnalytics[]
  rangeDays: number
  colors: Record<string, string>
}

function formatRating(rating: number | null) {
  return rating === null ? "—" : rating.toFixed(1)
}

export function RatingsPanel({
  analytics,
  rangeDays,
  colors,
}: RatingsPanelProps) {
  const rows = analytics
    .map(({ agent, daily }) => {
      const period = sliceRange(daily, rangeDays)
      const reviews = sumBy(period, "reviews")
      return {
        agent,
        reviews,
        rating: averageRating(reviews, sumBy(period, "stars")),
      }
    })
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))

  const reviews = rows.reduce((sum, row) => sum + row.reviews, 0)
  const stars = analytics.reduce(
    (sum, { daily }) => sum + sumBy(sliceRange(daily, rangeDays), "stars"),
    0
  )
  const rating = averageRating(reviews, stars)

  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-2xl border border-muted/40 bg-background-100 p-5">
      <div>
        <h2 className="flex items-center gap-2 font-semibold text-foreground">
          Reviews <DevMark kind="mock" note={API_GAPS.analytics.reviews} />
        </h2>
        <p className="text-sm text-muted-foreground">
          How users rate your agents over the last {rangeDays} days.
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <p className="flex items-baseline gap-2">
          <span className="text-3xl font-semibold text-foreground">
            {formatRating(rating)}
          </span>
          <span className="text-sm text-muted-foreground">/ {MAX_RATING}</span>
        </p>
        <span className="flex items-center gap-0.5" aria-hidden>
          {Array.from({ length: MAX_RATING }, (_, i) => (
            <Star
              key={i}
              className={
                rating !== null && i < Math.round(rating)
                  ? "size-4 fill-amber-400 text-amber-400"
                  : "size-4 text-muted-foreground/30"
              }
            />
          ))}
        </span>
        <p className="text-xs text-muted-foreground tabular-nums">
          {formatNumber(reviews)} review{reviews === 1 ? "" : "s"}
        </p>
      </div>

      {rows.length > 1 && (
        <ul className="flex flex-col gap-2.5 border-t border-muted/30 pt-4">
          {rows.map((row) => (
            <li
              key={row.agent.id}
              className="grid grid-cols-[minmax(0,7rem)_1fr_4.5rem] items-center gap-3 text-xs"
            >
              <span className="truncate font-mono text-foreground">
                {row.agent.name}
              </span>
              <span className="h-2 overflow-hidden rounded-full bg-muted/15">
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${((row.rating ?? 0) / MAX_RATING) * 100}%`,
                    background: colors[row.agent.id],
                  }}
                />
              </span>
              <span className="text-right text-muted-foreground tabular-nums">
                <span className="text-foreground">
                  ★ {formatRating(row.rating)}
                </span>{" "}
                · {formatNumber(row.reviews)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
