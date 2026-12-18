// En-tête de la marketplace avec ses chiffres.

import type { Agent } from "@/lib/agents/types"
import { countAuthors, countSecure } from "@/lib/agents/stats"
import { formatCompactCount } from "@/lib/format/count"

import { ScrollReveal } from "@/components/shared/motion/scroll-reveal"

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

type HeroProps = {
  agents: Agent[]
}

function plural(count: number, word: string) {
  return `${count.toLocaleString("en-US")} ${word}${count === 1 ? "" : "s"}`
}

export function Hero({ agents }: HeroProps) {
  const authorsCount = countAuthors(agents)
  const weekAgo = Date.now() - WEEK_MS
  const newThisWeek = agents.filter(
    (agent) =>
      agent.created_at && new Date(agent.created_at).getTime() >= weekAgo
  ).length

  const stats = [
    {
      value: `+${newThisWeek.toLocaleString("en-US")}`,
      label: "This week",
    },
    {
      value: formatCompactCount(
        agents.reduce((sum, agent) => sum + agent.downloads_count, 0)
      ),
      label: "Installs",
    },
    {
      value:
        agents.length === 0
          ? "—"
          : `${Math.round((countSecure(agents) / agents.length) * 100)}%`,
      label: "Marked secure",
    },
  ]

  return (
    <div className="mb-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-4">
      <ScrollReveal className="flex flex-col gap-5">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3 py-1 font-mono text-xs tracking-wider text-primary">
          <span className="fx-live-dot size-1.5 rounded-full bg-primary" />
          MARKETPLACE
        </span>
        <h1 className="text-4xl font-bold sm:text-5xl">
          Find your <span className="fx-gradient-text">next agent</span>.
        </h1>
        <p className="max-w-md text-foreground/60">
          {plural(agents.length, "agent")} from {plural(authorsCount, "author")}
          . Read field reports, check permissions, install with a single
          command.
        </p>
      </ScrollReveal>
      <ScrollReveal
        delay={120}
        className="flex flex-wrap items-end justify-center gap-6 sm:gap-8 lg:justify-start"
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col items-center gap-2 lg:items-start"
          >
            <p className="text-xl font-bold whitespace-nowrap">{stat.value}</p>
            <p className="text-sm whitespace-nowrap text-foreground/60">
              {stat.label}
            </p>
          </div>
        ))}
      </ScrollReveal>
    </div>
  )
}
