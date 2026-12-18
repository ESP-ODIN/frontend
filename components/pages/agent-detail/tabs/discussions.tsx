// Onglet Discussions de la fiche agent : les posts de la communauté qui citent l'agent.

"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { MessagesSquare, PenLine } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { API_GAPS } from "@/lib/api/gaps"
import { getFollowingIds } from "@/lib/api/social/follows"
import { agentHref, composePostHref } from "@/lib/navigation/routes"
import { loadAgentDiscussionsAction } from "@/lib/social/actions"
import type { FeedResult } from "@/lib/social/types"
import type { UserPostsResult } from "@/lib/social/user-posts"

import { FeedSkeleton } from "@/components/shared/social/post/feed-skeleton"
import { DevMark } from "@/components/dev/dev-mark"
import { UserPosts } from "@/components/shared/social/post/user-posts"
import { Button } from "@/components/ui/button"

type AgentDiscussionsProps = {
  agent: Agent
  viewerId: string | null
}

function toPostsResult(feed: FeedResult): UserPostsResult {
  if (feed.source === "signed-out") return { status: "signed-out" }
  if (feed.notice && feed.posts.length === 0)
    return { status: "error", message: feed.notice }
  return { status: "ok", posts: feed.posts, savedIds: feed.savedIds }
}

export function AgentDiscussions({ agent, viewerId }: AgentDiscussionsProps) {
  const [feed, setFeed] = useState<FeedResult | null>(null)

  useEffect(() => {
    let cancelled = false
    getFollowingIds()
      .then((ids) => loadAgentDiscussionsAction(agent.name, ids))
      .catch((): FeedResult => ({
        source: "api",
        posts: [],
        meId: null,
        savedIds: [],
        notice: "Unable to load the discussions.",
      }))
      .then((result) => {
        if (!cancelled) setFeed(result)
      })
    return () => {
      cancelled = true
    }
  }, [agent.name])

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          What the community says about {agent.name}
          <DevMark
            kind="missing"
            note={
              feed?.source === "demo"
                ? API_GAPS.social.demoPosts
                : API_GAPS.social.agentDiscussions
            }
          />
        </p>
        <Button
          variant="outline"
          size="sm"
          render={<Link href={composePostHref(agent.name)} />}
        >
          <PenLine /> Start a discussion
        </Button>
      </div>

      {feed ? (
        <UserPosts
          result={toPostsResult(feed)}
          isMe={false}
          viewerId={viewerId}
          mentionedAgents={[agent]}
          loginNext={agentHref(agent.id)}
          empty={{
            icon: MessagesSquare,
            message: `No discussion about ${agent.name} yet.`,
          }}
        />
      ) : (
        <FeedSkeleton count={2} />
      )}
    </div>
  )
}
