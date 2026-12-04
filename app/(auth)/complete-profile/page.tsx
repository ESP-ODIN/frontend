// Complétion du profil après une première connexion Google / GitHub : pseudo et date de naissance.

import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { UserRoundCheck } from "lucide-react"

import { getCurrentUser } from "@/lib/auth/current-user"
import { safeRedirectPath } from "@/lib/auth/redirect"
import { loginHref, ROUTES } from "@/lib/navigation/routes"

import { CompleteProfileForm } from "@/components/pages/auth/complete-profile/complete-profile-form"
import { Logo } from "@/components/layout/logo"
import { ScrollReveal } from "@/components/shared/motion/scroll-reveal"
import { SpotlightPanel } from "@/components/shared/motion/spotlight-panel"

export const metadata: Metadata = {
  title: "Complete your profile — Odin",
  description: "Choose a username to finish creating your Odin account.",
}

type PageProps = {
  searchParams: Promise<{ next?: string | string[] }>
}

function suggestUsername(email: string | undefined): string {
  return (email?.split("@")[0] ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 30)
}

export default async function Page({ searchParams }: PageProps) {
  const next = safeRedirectPath((await searchParams).next)
  const user = await getCurrentUser()
  if (!user) redirect(loginHref(ROUTES.completeProfile))

  return (
    <div className="flex min-h-[70vh] items-center justify-center py-12">
      <ScrollReveal className="mx-auto w-full max-w-md">
        <SpotlightPanel className="rounded-3xl">
          <div className="flex flex-col gap-6 rounded-3xl border border-muted/40 bg-background-100 p-6 shadow-xl shadow-black/[0.03] sm:p-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <Logo showName={false} />
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3 py-1 font-mono text-xs tracking-wider text-primary">
                <UserRoundCheck className="size-3" />
                ALMOST THERE
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Complete your profile
              </h1>
              <p className="text-sm text-muted-foreground">
                Pick a username so other people can find you on Odin.
              </p>
            </div>
            <CompleteProfileForm
              suggestedUsername={user.username ?? suggestUsername(user.email)}
              next={next}
            />
          </div>
        </SpotlightPanel>
      </ScrollReveal>
    </div>
  )
}
