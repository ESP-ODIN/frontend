// Carte de la page de connexion.

import Link from "next/link"
import { Lock } from "lucide-react"

import { Logo } from "@/components/layout/logo"
import { OAuthButtons } from "@/components/pages/auth/oauth/oauth-buttons"
import { OAuthErrorMessage } from "@/components/pages/auth/oauth/oauth-error"
import { LoginForm } from "@/components/pages/auth/login/login-form"
import { SpotlightPanel } from "@/components/shared/motion/spotlight-panel"
import { ScrollReveal } from "@/components/shared/motion/scroll-reveal"
import { ROUTES, type OAuthError } from "@/lib/navigation/routes"

type LoginCardProps = {
  redirectTo: string
  error?: OAuthError
}

export function LoginCard({ redirectTo, error }: LoginCardProps) {
  return (
    <ScrollReveal className="mx-auto w-full max-w-lg">
      <SpotlightPanel className="rounded-3xl">
        <div className="flex flex-col gap-6 rounded-3xl border border-muted/40 bg-background-100 p-6 shadow-xl shadow-black/[0.03] sm:p-8">
          <div className="flex flex-col items-center gap-3 text-center">
            <Logo showName={false} />
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3 py-1 font-mono text-xs tracking-wider text-primary">
              <Lock className="size-3" />
              SECURE ACCESS
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Log in
            </h1>
            <p className="text-sm text-muted-foreground">
              Log in to Odin to get back to your agents.
            </p>
          </div>

          {error && <OAuthErrorMessage error={error} />}

          <OAuthButtons next={redirectTo} />

          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-muted/30" />
            <span className="text-xs tracking-wider text-muted-foreground uppercase">
              or
            </span>
            <span className="h-px flex-1 bg-muted/30" />
          </div>

          <LoginForm redirectTo={redirectTo} />

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href={ROUTES.register}
              className="font-medium text-primary hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </SpotlightPanel>
    </ScrollReveal>
  )
}
