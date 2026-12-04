// Mon profil social : en-tête, posts, likés et enregistrés.

import Link from "next/link"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { Pencil } from "lucide-react"

import { getCurrentUser } from "@/lib/auth/current-user"
import { loadUserProfile } from "@/lib/profiles/user-profile"
import { ACCOUNT_ROUTES, loginHref } from "@/lib/navigation/routes"

import { Button } from "@/components/ui/button"
import { ProfileSwitch } from "@/components/pages/profile/profile-switch"
import { ProfileHeader } from "@/components/pages/profile/header/profile-header"
import { MyPosts } from "@/components/pages/profile/me/my-posts"
import { PinnedAgents } from "@/components/pages/profile/pinned-agents"
import { ProfileCompletion } from "@/components/pages/profile/me/profile-completion"

export const metadata: Metadata = {
  title: "Profile — Odin",
  description: "Your posts, the ones you liked or saved, and your followers.",
}

export default async function Page() {
  const account = await getCurrentUser()
  if (!account) redirect(loginHref(ACCOUNT_ROUTES.profile))

  const profile = await loadUserProfile(account.id)

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 py-6 lg:py-8">
      <ProfileSwitch current="social" />

      <ProfileHeader
        profile={profile}
        actions={
          <Button
            variant="outline"
            size="xs"
            render={<Link href={`${ACCOUNT_ROUTES.settings}#profile`} />}
          >
            <Pencil /> Edit profile
          </Button>
        }
      />

      <ProfileCompletion
        userId={account.id}
        bio={profile.identity.bio}
        githubUrl={profile.identity.githubUrl}
        postsCount={
          profile.posts.status === "ok" ? profile.posts.posts.length : 0
        }
      />

      <PinnedAgents userId={account.id} isMe />

      <MyPosts
        viewerId={account.id}
        posts={profile.posts}
        mentionedAgents={profile.mentionedAgents}
      />
    </div>
  )
}
