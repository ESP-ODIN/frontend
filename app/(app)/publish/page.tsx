// Formulaire de publication d'un agent, ou d'une nouvelle version avec ?agent=<id>.

import { notFound, redirect } from "next/navigation"
import type { Metadata } from "next"

import { getAgent } from "@/lib/api/catalog/agents"
import { getCurrentUser } from "@/lib/auth/current-user"
import { DRAFT_PARAM, parseDraft } from "@/lib/publish/url-state"
import { draftFromAgent, versionTarget } from "@/lib/publish/new-version"
import { agentHref } from "@/lib/navigation/routes"
import { API_GAPS } from "@/lib/api/gaps"

import { PublishWizard } from "@/components/pages/publish/publish-wizard"
import { DevMark } from "@/components/dev/dev-mark"

export const metadata: Metadata = {
  title: "Publish an agent — Odin",
  description: "Publish your agent on the Odin marketplace in five steps.",
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const draftParam = params[DRAFT_PARAM]
  const agentParam = params.agent
  const user = await getCurrentUser()
  const author = user?.username ? `@${user.username}` : (user?.email ?? null)

  const agent =
    typeof agentParam === "string" ? await getAgent(agentParam) : null
  if (typeof agentParam === "string" && !agent) notFound()
  if (agent && user && agent.creator_id !== user.id)
    redirect(agentHref(agent.id))

  const savedDraft = parseDraft(
    typeof draftParam === "string" ? draftParam : null
  )
  const initialDraft =
    savedDraft ?? (agent ? { data: draftFromAgent(agent), step: 0 } : null)
  const target = agent ? versionTarget(agent) : null

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
      <div>
        <h1 className="flex items-center gap-2 font-heading text-2xl font-bold text-foreground sm:text-3xl">
          {target ? (
            <>
              New version of <span className="font-mono">{target.name}</span>
              <DevMark kind="missing" note={API_GAPS.publish.newVersion} />
            </>
          ) : (
            "Publish an agent"
          )}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {target
            ? `Current version: ${target.previousVersion ?? "unknown"}. Point to the repository, bump the version and describe what changed.`
            : "Share your agent with the Odin community by filling in its manifest and permissions."}
        </p>
      </div>
      <PublishWizard
        initialDraft={initialDraft}
        target={target}
        author={author}
      />
    </div>
  )
}
