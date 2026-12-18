// Fiche détaillée d'un agent.

import { notFound } from "next/navigation"
import type { Metadata } from "next"

import { getAgent } from "@/lib/api/catalog/agents"
import { getSavedAgentIds } from "@/lib/api/catalog/saved-agents"
import { loadAgentReviewsAction } from "@/lib/agents/review-actions"
import { accountDisplay, getCurrentUser } from "@/lib/auth/current-user"
import { getSessionToken } from "@/lib/auth/session"

import { Separator } from "@/components/ui/separator"
import { AgentBreadcrumb } from "@/components/pages/agent-detail/header/breadcrumb"
import { AgentHeader } from "@/components/pages/agent-detail/header/header"
import { AgentInstallBar } from "@/components/pages/agent-detail/install-bar/install-bar"
import { AgentStatsBar } from "@/components/pages/agent-detail/header/stats-bar"
import { AgentTabsSection } from "@/components/pages/agent-detail/tabs/tabs-section"
import { AgentSidebar } from "@/components/pages/agent-detail/sidebar/agent-sidebar"
import { ScrollReveal } from "@/components/shared/motion/scroll-reveal"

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

async function isSaved(agentId: string): Promise<boolean> {
  const token = await getSessionToken()
  if (!token) return false
  const ids = await getSavedAgentIds(token).catch((): string[] => [])
  return ids.includes(agentId)
}

export default async function Page({ params }: PageProps) {
  const { id } = await params
  const [agent, user] = await Promise.all([getAgent(id), getCurrentUser()])
  if (!agent) notFound()

  const [reviews, saved] = await Promise.all([
    loadAgentReviewsAction(agent.id),
    user ? isSaved(agent.id) : false,
  ])
  const isLoggedIn = user !== null
  const viewer = user
    ? { id: user.id, label: accountDisplay(user).title }
    : null
  const myRating =
    (reviews.ok &&
      reviews.data.find((review) => review.authorId === user?.id)?.rating) ||
    0

  return (
    <div className="flex flex-col gap-8 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
      <ScrollReveal>
        <AgentBreadcrumb tags={agent.tags} name={agent.name} />
      </ScrollReveal>
      <ScrollReveal delay={60}>
        <AgentHeader
          agent={agent}
          isLoggedIn={isLoggedIn}
          viewerId={user?.id}
        />
      </ScrollReveal>
      <ScrollReveal delay={120} className="flex flex-col gap-8">
        <AgentInstallBar
          agent={agent}
          viewerId={viewer?.id ?? null}
          saved={saved}
          myRating={myRating}
        />
        <AgentStatsBar agent={agent} />
      </ScrollReveal>
      <Separator className="mb-0" />

      <div className="flex flex-col gap-10 lg:flex-row">
        <ScrollReveal delay={160} className="min-w-0 flex-1">
          <AgentTabsSection
            agent={agent}
            viewer={viewer}
            reviews={reviews.ok ? reviews.data : null}
          />
        </ScrollReveal>
        <AgentSidebar agent={agent} />
      </div>
    </div>
  )
}
