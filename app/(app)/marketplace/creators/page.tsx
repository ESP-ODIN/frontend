import type { Metadata } from "next"

import { getMarketplaceAgents } from "@/lib/api/agents"
import { summarizeCreators } from "@/lib/agents/creator"
import { formatCompactCount } from "@/lib/format/count"
import { ScrollReveal } from "@/components/motion/scroll-reveal"
import { Separator } from "@/components/ui/separator"
import { CreatorsBrowser } from "@/components/creator/creators-browser"
import { MarketplaceTabs } from "@/components/marketplace/section-tabs"

export const metadata: Metadata = {
  title: "Creators — Odin",
  description: "Meet the people who publish agents on the Odin marketplace.",
}

/**
 * Annuaire des créateurs : tous ceux qui ont au moins un agent publié, déduits du catalogue (il
 * n'y a pas de route qui liste les créateurs).
 */
export default async function Page() {
  const agents = await getMarketplaceAgents()
  const creators = summarizeCreators(agents)
  const installs = creators.reduce((sum, creator) => sum + creator.installs, 0)

  const stats = [
    {
      value: creators.length.toLocaleString("en-US"),
      label: creators.length === 1 ? "Creator" : "Creators",
    },
    { value: agents.length.toLocaleString("en-US"), label: "Agents published" },
    { value: formatCompactCount(installs), label: "Total installs" },
  ]

  return (
    <>
      <MarketplaceTabs current="creators" className="mb-8" />
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-4">
          <ScrollReveal className="flex flex-col gap-5">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3 py-1 font-mono text-xs tracking-wider text-primary">
              <span className="fx-live-dot size-1.5 rounded-full bg-primary" />
              CREATORS
            </span>
            <h1 className="text-4xl font-bold sm:text-5xl">
              The people{" "}
              <span className="fx-gradient-text">behind the agents</span>.
            </h1>
            <p className="max-w-md text-foreground/60">
              Everyone who has shipped an agent on Odin, with their most
              installed work.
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
                <p className="text-xl font-bold whitespace-nowrap">
                  {stat.value}
                </p>
                <p className="text-sm whitespace-nowrap text-foreground/60">
                  {stat.label}
                </p>
              </div>
            ))}
          </ScrollReveal>
        </div>

        <Separator />

        <CreatorsBrowser creators={creators} />
      </div>
    </>
  )
}
