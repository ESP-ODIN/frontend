// Page Community : le feed social.

import { Suspense } from "react"
import { redirect } from "next/navigation"
import type { Metadata } from "next"

import { getMarketplaceAgents } from "@/lib/api/catalog/agents"
import { collectCreators } from "@/lib/agents/creator"
import { accountDisplay, getCurrentUser } from "@/lib/auth/current-user"
import { loginHref, ROUTES } from "@/lib/navigation/routes"

import { CommunityHero } from "@/components/community/community-hero"
import { CommunityFeed } from "@/components/community/community-feed"
import { FeedSkeleton } from "@/components/community/feed-skeleton"

export const metadata: Metadata = {
  title: "Community — Odin",
  description:
    "Field reports, tutorials and questions from the Odin community.",
}

export default async function Page() {
  const [agents, user] = await Promise.all([
    getMarketplaceAgents().catch(() => []),
    getCurrentUser(),
  ])
  const creators = collectCreators(agents)

  if (!user) redirect(loginHref(ROUTES.community))
  const me = { id: user.id, label: accountDisplay(user).title }

  return (
    <div className="flex w-full flex-col gap-8 pb-16">
      <CommunityHero />
      <div className="relative left-1/2 w-[min(calc(100vw-2rem),1400px)] -translate-x-1/2 sm:w-[min(calc(100vw-3rem),1400px)]">
        <Suspense fallback={<FeedSkeleton />}>
          <CommunityFeed me={me} agents={agents} creators={creators} />
        </Suspense>
      </div>
    </div>
  )
}
