// Fiche détaillée d'un agent.

import { notFound } from "next/navigation"
import type { Metadata } from "next"

import { getAgent } from "@/lib/api/catalog/agents"
import { getSessionAccount, isAuthenticated } from "@/lib/auth/session"

import { Separator } from "@/components/ui/separator"
import { AgentBreadcrumb } from "@/components/agent/detail/breadcrumb"
import { AgentHeader } from "@/components/agent/detail/header"
import { AgentInstallBar } from "@/components/agent/detail/install-bar"
import { AgentStatsBar } from "@/components/agent/detail/stats-bar"
import { AgentTabsSection } from "@/components/agent/detail/tabs-section"
import { AgentSidebar } from "@/components/agent/detail/sidebar/agent-sidebar"
import { ScrollReveal } from "@/components/motion/scroll-reveal"

type PageProps = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params
  const agent = await getAgent(id)

  return {
    title: agent ? `${agent.name} — Odin` : "Agent not found — Odin",
    description: agent?.description,
  }
}

export default async function Page({ params }: PageProps) {
  const { id } = await params
  const [agent, isLoggedIn, account] = await Promise.all([
    getAgent(id),
    isAuthenticated(),
    getSessionAccount(),
  ])

  if (!agent) notFound()

  return (
    <div className="flex flex-col gap-8 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
      <ScrollReveal>
        <AgentBreadcrumb tags={agent.tags} name={agent.name} />
      </ScrollReveal>
      <ScrollReveal delay={60}>
        <AgentHeader
          agent={agent}
          isLoggedIn={isLoggedIn}
          viewerId={account?.id}
        />
      </ScrollReveal>
      <ScrollReveal delay={120} className="flex flex-col gap-8">
        <AgentInstallBar agent={agent} isLoggedIn={isLoggedIn} />
        <AgentStatsBar agent={agent} />
      </ScrollReveal>
      <Separator className="mb-0" />

      <div className="flex flex-col gap-10 lg:flex-row">
        <ScrollReveal delay={160} className="min-w-0 flex-1">
          <AgentTabsSection agent={agent} />
        </ScrollReveal>
        <AgentSidebar agent={agent} />
      </div>
    </div>
  )
}
