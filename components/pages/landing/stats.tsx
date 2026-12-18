// Chiffres clés de la landing.

import type { LucideIcon } from "lucide-react"
import { Boxes, Download, ShieldCheck, Users } from "lucide-react"

import { cn } from "@/lib/utils"
import { countAuthors, countSecure } from "@/lib/agents/stats"
import type { Agent } from "@/lib/agents/types"

import { StatCounter } from "@/components/shared/motion/stat-counter"
import { ScrollReveal } from "@/components/shared/motion/scroll-reveal"

type StatItem = {
  icon: LucideIcon
  target: number
  decimals?: number
  suffix?: string
  label: string
}

type StatsProps = {
  agents: Agent[]
}

// 1 234 567 → 1,2 M ; 12 345 → 12,3 k.
function compact(
  value: number
): Pick<StatItem, "target" | "decimals" | "suffix"> {
  if (value >= 1_000_000)
    return { target: value / 1_000_000, decimals: 1, suffix: "M" }
  if (value >= 1_000) return { target: value / 1_000, decimals: 1, suffix: "k" }
  return { target: value }
}

export function Stats({ agents }: StatsProps) {
  const installs = agents.reduce((sum, agent) => sum + agent.downloads_count, 0)
  const stats: StatItem[] = [
    { icon: Boxes, target: agents.length, label: "PUBLISHED AGENTS" },
    { icon: Download, ...compact(installs), label: "INSTALLS" },
    { icon: Users, target: countAuthors(agents), label: "AUTHORS" },
    {
      icon: ShieldCheck,
      target:
        agents.length === 0
          ? 0
          : Math.round((countSecure(agents) / agents.length) * 100),
      suffix: "%",
      label: "MARKED SECURE",
    },
  ]

  return (
    <div className="grid grid-cols-2 overflow-hidden rounded-3xl border border-muted/40 sm:grid-cols-4">
      {stats.map((stat, index) => (
        <ScrollReveal
          key={stat.label}
          delay={index * 80}
          className={cn(
            "group flex flex-col items-center justify-center gap-2 p-6 text-center transition-colors hover:bg-primary/5 sm:p-8",
            index % 2 !== 0 && "border-l border-muted/40",
            index >= 2 && "border-t border-muted/40",
            "sm:border-t-0",
            index !== 0 && "sm:border-l"
          )}
        >
          <stat.icon className="mb-1 size-5 text-primary opacity-70 transition-transform group-hover:scale-110" />
          <p className="text-3xl font-bold text-foreground tabular-nums">
            <StatCounter
              target={stat.target}
              decimals={stat.decimals}
              suffix={stat.suffix}
            />
          </p>
          <p className="font-mono text-xs tracking-wider text-muted-foreground">
            {stat.label}
          </p>
        </ScrollReveal>
      ))}
    </div>
  )
}
