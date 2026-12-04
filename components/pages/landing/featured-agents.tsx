// Agents mis en avant sur la landing.

import Link from "next/link"
import { ArrowRight } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { API_GAPS } from "@/lib/api/gaps"
import { ROUTES } from "@/lib/navigation/routes"

import { Button } from "@/components/ui/button"
import { AgentCard } from "@/components/shared/agent/agent-card"
import { SectionHeader } from "@/components/pages/landing/section-header"
import { TiltCard } from "@/components/shared/motion/tilt-card"
import { ScrollReveal } from "@/components/shared/motion/scroll-reveal"
import { Magnetic } from "@/components/shared/motion/magnetic"
import { DevMark } from "@/components/dev/dev-mark"

type FeaturedAgentsProps = {
  agents: Agent[]
}

export function FeaturedAgents({ agents }: FeaturedAgentsProps) {
  const picked = agents.filter((agent) => agent.spotlight).slice(0, 3)

  return (
    <div id="agents" className="flex scroll-mt-28 flex-col items-center gap-10">
      <SectionHeader
        eyebrow={
          <>
            PICKED THIS WEEK{" "}
            {picked.length === 0 && (
              <DevMark kind="missing" note={API_GAPS.catalog.spotlight} />
            )}
          </>
        }
        title="Hand-picked by the registry team."
      />

      {picked.length === 0 ? (
        <p className="text-muted-foreground">
          No hand-picked agents this week.
        </p>
      ) : (
        <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-3">
          {picked.map((agent, index) => (
            <ScrollReveal key={agent.id} delay={index * 100} className="h-full">
              <TiltCard className="h-full rounded-xl">
                <AgentCard agent={agent} staticType />
              </TiltCard>
            </ScrollReveal>
          ))}
        </div>
      )}

      <Magnetic>
        <Button
          variant="outline"
          size="lg"
          icon={ArrowRight}
          iconPosition="right"
          className="rounded-full"
          render={<Link href={ROUTES.marketplace} />}
        >
          Explore all agents
        </Button>
      </Magnetic>
    </div>
  )
}
