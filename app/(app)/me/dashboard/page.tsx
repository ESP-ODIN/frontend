import Link from "next/link"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { Plus, Rocket } from "lucide-react"

import { getCreatorAgents } from "@/lib/api/agents"
import { getSessionAccount } from "@/lib/auth/session"
import { buildMockDashboard } from "@/lib/dashboard/mock"
import { ACCOUNT_ROUTES } from "@/lib/navigation/account-routes"
import { Button } from "@/components/ui/button"
import { IconTile } from "@/components/shared/icon-tile"
import { ScrollReveal } from "@/components/motion/scroll-reveal"
import { DashboardView } from "@/components/dashboard/dashboard-view"
import { SubmissionsPanel } from "@/components/profile/submissions-panel"
import { ProfileSwitch } from "@/components/profile/profile-switch"

export const metadata: Metadata = {
  title: "Creator dashboard — Odin",
  description:
    "Submissions, installs, likes and errors of the agents you published.",
}

/**
 * Dashboard créateur, l'autre face de mon profil : mes soumissions en cours et les analytics de mes
 * agents publiés.
 */
export default async function Page() {
  const account = await getSessionAccount()
  // Le proxy redirige déjà sans cookie ; ici on couvre un cookie présent mais illisible.
  if (!account) redirect(`/login?next=${ACCOUNT_ROUTES.dashboard}`)

  const published = await getCreatorAgents(account.id)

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
          <Button render={<Link href="/publish" />}>
            <Plus /> Publish an agent
          </Button>
        </div>
      </ScrollReveal>

      <SubmissionsPanel />

      {published.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-muted/50 px-6 py-16 text-center">
          <IconTile icon={Rocket} />
          <h2 className="text-xl font-bold text-foreground">
            No agent published yet
          </h2>
          <p className="max-w-md text-muted-foreground">
            Once your first agent passes the security review and lands on the
            marketplace, its installs, likes and errors show up here.
          </p>
          <Button render={<Link href="/publish" />}>
            Publish your first agent
          </Button>
        </div>
      ) : (
        // Pas de ScrollReveal ici : sur mobile, un bloc aussi haut n'atteint jamais son seuil de visibilité.
        <DashboardView data={buildMockDashboard(published)} />
      )}
    </div>
  )
}
