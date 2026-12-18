// Mon dashboard créateur : soumissions et statistiques de mes agents.

import Link from "next/link"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { Plus, Rocket } from "lucide-react"

import { getCreatorAgents } from "@/lib/api/catalog/agents"
import { getSessionAccount, getSessionToken } from "@/lib/auth/session"
import { getCreatorDashboard } from "@/lib/api/catalog/analytics"
import { getSubmissions } from "@/lib/agents/submissions"
import { ACCOUNT_ROUTES, ROUTES, loginHref } from "@/lib/navigation/routes"

import { Button } from "@/components/ui/button"
import { IconTile } from "@/components/shared/display/icon-tile"
import { ScrollReveal } from "@/components/shared/motion/scroll-reveal"
import { DashboardView } from "@/components/pages/dashboard/dashboard-view"
import { SubmissionsPanel } from "@/components/pages/dashboard/submissions-panel"
import { ProfileSwitch } from "@/components/pages/profile/profile-switch"

export const metadata: Metadata = {
  title: "Creator dashboard — Odin",
  description:
    "Submissions, installs, reviews and errors of the agents you published.",
}

export default async function Page() {
  const [account, token] = await Promise.all([
    getSessionAccount(),
    getSessionToken(),
  ])
  if (!account) redirect(loginHref(ACCOUNT_ROUTES.dashboard))

  // Avec mon jeton, la marketplace renvoie aussi mes agents en revue ou refusés.
  const agents = await getCreatorAgents(account.id, token).catch(() => [])
  const published = agents.filter(
    (agent) => agent.publication_status === "published"
  )
  const submissions = await getSubmissions(agents)

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 py-6 lg:py-8">
      <ProfileSwitch current="creator" />

      <ScrollReveal className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
            Creator
          </p>
          <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            Dashboard
          </h1>
          <p className="text-muted-foreground">
            {published.length === 0
              ? "No agent published yet"
              : `${published.length} agent${published.length === 1 ? "" : "s"} published`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button render={<Link href={ROUTES.publish} />}>
            <Plus /> Publish an agent
          </Button>
        </div>
      </ScrollReveal>

      <SubmissionsPanel submissions={submissions} />

      {published.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-muted/50 px-6 py-16 text-center">
          <IconTile icon={Rocket} />
          <h2 className="text-xl font-bold text-foreground">
            No agent published yet
          </h2>
          <p className="max-w-md text-muted-foreground">
            Once your first agent passes the security review and lands on the
            marketplace, its installs, reviews and errors show up here.
          </p>
          {submissions.length === 0 && (
            <Button render={<Link href={ROUTES.publish} />}>
              Publish your first agent
            </Button>
          )}
        </div>
      ) : (
        <DashboardView data={getCreatorDashboard(published)} />
      )}
    </div>
  )
}
