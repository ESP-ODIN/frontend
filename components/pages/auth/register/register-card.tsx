// Carte de la page d'inscription.

import Link from "next/link"
import { Sparkles } from "lucide-react"

import { Logo } from "@/components/layout/logo"
import { OAuthButtons } from "@/components/pages/auth/oauth/oauth-buttons"
import { RegisterFlow } from "@/components/pages/auth/register/register-flow"
import { SpotlightPanel } from "@/components/shared/motion/spotlight-panel"
import { ScrollReveal } from "@/components/shared/motion/scroll-reveal"
import { ROUTES } from "@/lib/navigation/routes"

export function RegisterCard() {
  return (
    <ScrollReveal className="mx-auto w-full max-w-2xl">
      <SpotlightPanel className="rounded-3xl">
        <div className="flex flex-col gap-5 rounded-3xl border border-muted/40 bg-background-100 p-6 shadow-xl shadow-black/[0.03] sm:p-7">
          <div className="flex flex-col items-center gap-2 text-center">
            <Logo showName={false} />
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3 py-1 font-mono text-xs tracking-wider text-primary">
              <Sparkles className="size-3" />
              JOIN ODIN
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Create an account{" "}
            </h1>
            <p className="text-sm text-muted-foreground">
              Join Odin to publish and install agents.
            </p>
          </div>

          <OAuthButtons next={ROUTES.marketplace} />

          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-muted/30" />
            <span className="text-xs tracking-wider text-muted-foreground uppercase">
              or
            </span>
            <span className="h-px flex-1 bg-muted/30" />
          </div>

          <RegisterFlow />

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href={ROUTES.login}
              className="font-medium text-primary hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>
      </SpotlightPanel>
    </ScrollReveal>
  )
}
