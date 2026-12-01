// Profil public d'une personne : ses posts et, si elle publie, ses agents et ses statistiques.

import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { ArrowLeft, BarChart3, Boxes, MessageSquare } from "lucide-react"

import { UUID_RE } from "@/lib/agents/creator"
import { getCreatorStats } from "@/lib/profiles/creator-stats"
import { getProfileContext, identityTitle } from "@/lib/profiles/identity"
import { loadUserProfile } from "@/lib/profiles/user-profile"
import { ACCOUNT_ROUTES, userHref } from "@/lib/navigation/routes"

import { Button } from "@/components/ui/button"
import { FollowButton } from "@/components/community/follow-button"
import { CreatorStats } from "@/components/profile/creator/creator-stats"
import { Portfolio } from "@/components/profile/creator/portfolio"
import { PinnedAgents } from "@/components/profile/user/pinned-agents"
import { ProfileHeader } from "@/components/profile/user/profile-header"
import {
  ProfileSections,
  type ProfileSection,
} from "@/components/profile/user/profile-sections"
import { UserPosts } from "@/components/profile/user/user-posts"

type PageProps = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params
  if (!UUID_RE.test(id)) return { title: "Profile — Odin" }
  const { identity } = await getProfileContext(id)
  return {
    title: `${identity.fullName ?? identityTitle(identity)} — Odin`,
    description: identity.bio ?? "Posts, agents and activity on Odin.",
  }
}

export default async function Page({ params }: PageProps) {
  const { id } = await params
  if (!UUID_RE.test(id)) notFound()

  const profile = await loadUserProfile(id)
  const { identity, agents } = profile

  const sections: ProfileSection[] = [
    {
      id: "posts",
      label: "Posts",
      icon: <MessageSquare />,
      count:
        profile.posts.status === "ok" ? profile.posts.posts.length : undefined,
      content: (
        <UserPosts
          result={profile.posts}
          isMe={identity.isMe}
          viewerId={identity.viewerId}
          mentionedAgents={profile.mentionedAgents}
          loginNext={userHref(id)}
        />
      ),
    },
    ...(agents.length > 0
      ? [
          {
            id: "agents",
            label: "Agents",
            icon: <Boxes />,
            count: agents.length,
            content: <Portfolio agents={agents} />,
          },
          {
            id: "stats",
            label: "Stats",
            icon: <BarChart3 />,
            content: <CreatorStats stats={getCreatorStats(agents)} />,
          },
        ]
      : []),
  ]

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 py-6 lg:py-8">
      {identity.isMe && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
          <p className="text-foreground">
            This is how other people see your profile.
          </p>
          <Button
            variant="outline"
            size="sm"
            render={<Link href={ACCOUNT_ROUTES.profile} />}
          >
            <ArrowLeft /> Back to my profile
          </Button>
        </div>
      )}

      <ProfileHeader
        profile={profile}
        visitorView={identity.isMe}
        actions={
          !identity.isMe && (
            <FollowButton userId={id} isLoggedIn={identity.viewerId !== null} />
          )
        }
      />

      <PinnedAgents userId={id} isMe={false} />

      <ProfileSections sections={sections} />
    </div>
  )
}
