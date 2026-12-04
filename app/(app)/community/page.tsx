// Page Community : le feed social.

import { Suspense } from "react"
import { redirect } from "next/navigation"
import type { Metadata } from "next"

import { getMarketplaceAgents } from "@/lib/api/catalog/agents"
import { collectCreators } from "@/lib/agents/creator"
import { accountDisplay, getCurrentUser } from "@/lib/auth/current-user"
import { loginHref, ROUTES } from "@/lib/navigation/routes"

import { CommunityHero } from "@/components/pages/community/community-hero"
import { CommunityFeed } from "@/components/pages/community/feed/community-feed"
import { FeedSkeleton } from "@/components/shared/social/post/feed-skeleton"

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
      <Suspense fallback={<FeedSkeleton />}>
        <CommunityFeed me={me} agents={agents} creators={creators} />
      </Suspense>
    </div>
  )
}
