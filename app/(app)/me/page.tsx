// Mon profil social : en-tête, posts, likés et enregistrés.

import Link from "next/link"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { Pencil } from "lucide-react"

import { getCurrentUser } from "@/lib/auth/current-user"
import { loadUserProfile } from "@/lib/profiles/user-profile"
import { ACCOUNT_ROUTES } from "@/lib/navigation/routes"

import { Button } from "@/components/ui/button"
import { ProfileSwitch } from "@/components/profile/profile-switch"
import { ProfileHeader } from "@/components/profile/user/profile-header"
import { MyPosts } from "@/components/profile/user/my-posts"

export const metadata: Metadata = {
  title: "Profile — Odin",
  description:
    "Your posts, the ones you liked or saved, your badges and your followers.",
}

type PageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function Page({ searchParams }: PageProps) {
  const account = await getCurrentUser()
  if (!account) redirect(`/login?next=${ACCOUNT_ROUTES.profile}`)

  const { tab } = await searchParams
  if (tab === "settings") redirect(ACCOUNT_ROUTES.settings)
  if (tab === "creator") redirect(ACCOUNT_ROUTES.dashboard)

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

      <MyPosts
        viewerId={account.id}
        posts={profile.posts}
        mentionedAgents={profile.mentionedAgents}
      />
    </div>
  )
}
