import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { ArrowLeft } from "lucide-react"

import { UUID_RE } from "@/lib/agents/creator"
import { getProfileContext, identityTitle } from "@/lib/profiles/identity"
import { loadUserProfile } from "@/lib/profiles/load-user-profile"
import { userHref } from "@/lib/profiles/user"
import { ACCOUNT_ROUTES } from "@/lib/navigation/account-routes"
import { Button } from "@/components/ui/button"
import { FollowCreatorButton } from "@/components/creator/follow-creator-button"
import { ProfileHeader } from "@/components/profile/user/profile-header"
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
    description:
      identity.bio ?? "Posts, badges and activity on the Odin community.",
  }
}

/** Profil social public d'une personne : son identité, ses badges et ses posts. */
export default async function Page({ params }: PageProps) {
  const { id } = await params
  if (!UUID_RE.test(id)) notFound()

  const profile = await loadUserProfile(id)
  const { identity } = profile

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 py-6 lg:py-8">
      {identity.isMe && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
          <p className="text-foreground">
            This is how other people see your profile.
          </p>
          <Button variant="outline" size="sm" render={<Link href={ACCOUNT_ROUTES.profile} />}>
            <ArrowLeft /> Back to my profile
          </Button>
        </div>
      )}

      <ProfileHeader
        profile={profile}
        actions={
          !identity.isMe && (
            <FollowCreatorButton
              creatorId={id}
              isLoggedIn={identity.viewerId !== null}
            />
          )
        }
      />

      <section className="flex flex-col gap-4" aria-labelledby="user-posts">
        <h2
          id="user-posts"
          className="border-b border-border/60 pb-3 text-sm font-medium text-foreground"
        >
          Posts
        </h2>
        <UserPosts
          result={profile.posts}
          isMe={identity.isMe}
          mentionedAgents={profile.mentionedAgents}
          loginNext={userHref(id)}
        />
      </section>
    </div>
  )
}
