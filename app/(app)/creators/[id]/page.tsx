import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import {
  Boxes,
  CalendarDays,
  LayoutDashboard,
  Plus,
  UserRound,
} from "lucide-react"

import { CREATOR_PROFILE_NOTE } from "@/lib/api/creators"
import { UUID_RE } from "@/lib/agents/creator"
import { getProfileContext, identityTitle } from "@/lib/profiles/identity"
import { getCreatorStats } from "@/lib/profiles/creator"
import { userHref } from "@/lib/profiles/user"
import { ACCOUNT_ROUTES } from "@/lib/navigation/account-routes"
import { Button } from "@/components/ui/button"
import { AgentCard } from "@/components/agent/agent-card"
import { UserAvatar } from "@/components/community/user-avatar"
import { ScrollReveal } from "@/components/motion/scroll-reveal"
import { DevMark } from "@/components/dev/dev-mark"
import { FollowCreatorButton } from "@/components/creator/follow-creator-button"
import { CreatorStats } from "@/components/profile/creator/creator-stats"
import { GithubLink } from "@/components/profile/creator/github-link"
import { Portfolio } from "@/components/profile/creator/portfolio"

type PageProps = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params
  if (!UUID_RE.test(id)) return { title: "Creator — Odin" }
  const { identity } = await getProfileContext(id)
  return {
    title: `${identityTitle(identity)} · Creator — Odin`,
    description:
      identity.bio ??
      "Agents published by this creator on the Odin marketplace.",
  }
}

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

function SectionTitle({
  id,
  children,
}: {
  id: string
  children: React.ReactNode
}) {
  return (
    <h2 id={id} className="font-semibold text-foreground">
      {children}
    </h2>
  )
}

/**
 * Profil créateur, tourné vers ses agents : identité et GitHub, statistiques globales, agent phare
 * et portfolio. Le côté social (posts, badges) est sur /users/[id].
 */
export default async function Page({ params }: PageProps) {
  const { id } = await params
  if (!UUID_RE.test(id)) notFound()

  const { identity, agents } = await getProfileContext(id)
  const stats = getCreatorStats(agents)
  const title = identityTitle(identity)
  const since = identity.joinedAt
    ? `Joined ${monthFormatter.format(new Date(identity.joinedAt))}`
    : stats.firstPublishedAt &&
      `Publishing since ${monthFormatter.format(new Date(stats.firstPublishedAt))}`

  return (
    <div className="flex flex-col gap-10 py-6 lg:py-8">
      {identity.isMe && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
          <p className="text-foreground">
            This is your creator page, as other people see it.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              render={<Link href={ACCOUNT_ROUTES.dashboard} />}
            >
              <LayoutDashboard /> Dashboard
            </Button>
            <Button size="sm" render={<Link href="/publish" />}>
              <Plus /> Publish an agent
            </Button>
          </div>
        </div>
      )}

      <ScrollReveal className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <UserAvatar
          seed={identity.id}
          label={identity.fullName ?? title}
          size="xl"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
                Creator
              </p>
              <h1 className="flex items-center gap-2 font-heading text-2xl font-bold text-foreground sm:text-3xl">
                <span className="truncate font-mono">{title}</span>
                {!identity.known && (
                  <DevMark kind="missing" note={CREATOR_PROFILE_NOTE} />
                )}
              </h1>
              {identity.fullName && identity.username && (
                <p className="text-muted-foreground">{identity.fullName}</p>
              )}
            </div>
            {!identity.isMe && (
              <FollowCreatorButton
                creatorId={id}
                isLoggedIn={identity.viewerId !== null}
              />
            )}
          </div>

          {identity.bio && (
            <p className="max-w-2xl text-foreground/80">{identity.bio}</p>
          )}

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <GithubLink url={identity.githubUrl} isMe={identity.isMe} />
            {since && (
              <span className="flex items-center gap-1.5">
                <CalendarDays
                  aria-hidden
                  className="size-4 text-primary opacity-80"
                />
                {since}
              </span>
            )}
            <Link
              href={userHref(id)}
              className="flex items-center gap-1.5 transition-colors hover:text-primary hover:underline"
            >
              <UserRound
                aria-hidden
                className="size-4 text-primary opacity-80"
              />
              Social profile
            </Link>
          </div>
        </div>
      </ScrollReveal>

      {agents.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-muted/50 px-6 py-14 text-center">
          <Boxes aria-hidden className="size-6 text-muted-foreground" />
          <p className="text-muted-foreground">
            {identity.isMe
              ? "You haven't published any agent yet."
              : "This creator hasn't published any agent yet."}
          </p>
          <Button
            variant="outline"
            render={<Link href={identity.isMe ? "/publish" : "/marketplace"} />}
          >
            {identity.isMe ? "Publish an agent" : "Browse the marketplace"}
          </Button>
        </div>
      ) : (
        <>
          <section
            className="flex flex-col gap-4"
            aria-labelledby="creator-stats"
          >
            <SectionTitle id="creator-stats">Stats</SectionTitle>
            <CreatorStats stats={stats} />
          </section>

          {stats.topAgent && agents.length > 1 && (
            <section
              className="flex flex-col gap-4"
              aria-labelledby="creator-featured"
            >
              <SectionTitle id="creator-featured">Most installed</SectionTitle>
              <AgentCard agent={stats.topAgent} className="md:max-w-xl" />
            </section>
          )}

          <section
            className="flex flex-col gap-4"
            aria-labelledby="creator-portfolio"
          >
            <SectionTitle id="creator-portfolio">Portfolio</SectionTitle>
            <Portfolio agents={agents} />
          </section>
        </>
      )}
    </div>
  )
}
