// Page d'un post : le post en entier et ses commentaires.

import { redirect } from "next/navigation"
import type { Metadata } from "next"

import { getMarketplaceAgents } from "@/lib/api/catalog/agents"
import { accountDisplay, getCurrentUser } from "@/lib/auth/current-user"
import { loginHref, postHref } from "@/lib/navigation/routes"

import { PostThread } from "@/components/pages/post/post-thread"

export const metadata: Metadata = {
  title: "Post — Odin community",
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [user, agents] = await Promise.all([
    getCurrentUser(),
    getMarketplaceAgents().catch(() => []),
  ])
  if (!user) redirect(loginHref(postHref(id)))

  const display = accountDisplay(user)
  const me = {
    id: user.id,
    label: display.title,
    handle: user.username,
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-6 lg:py-8">
      <PostThread postId={id} me={me} agents={agents} />
    </div>
  )
}
