// Carte de la page de confirmation d'email.

import { MailCheck } from "lucide-react"

import { Logo } from "@/components/layout/logo"
import { ConfirmEmailForm } from "@/components/pages/auth/confirm-email/confirm-email-form"
import { SpotlightPanel } from "@/components/shared/motion/spotlight-panel"
import { ScrollReveal } from "@/components/shared/motion/scroll-reveal"

type ConfirmEmailCardProps = {
  token?: string
}

export function ConfirmEmailCard({ token }: ConfirmEmailCardProps) {
  return (
    <ScrollReveal className="mx-auto w-full max-w-lg">
      <SpotlightPanel className="rounded-3xl">
        <div className="flex flex-col gap-6 rounded-3xl border border-muted/40 bg-background-100 p-6 shadow-xl shadow-black/[0.03] sm:p-8">
          <div className="flex flex-col items-center gap-3 text-center">
            <Logo showName={false} />
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3 py-1 font-mono text-xs tracking-wider text-primary">
              <MailCheck className="size-3" />
              NEW EMAIL
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Confirm your new email
            </h1>
            <p className="text-sm text-muted-foreground">
              Your account switches to this address once you confirm. You then
              sign in again everywhere.
            </p>
          </div>

          <ConfirmEmailForm token={token} />
        </div>
      </SpotlightPanel>
    </ScrollReveal>
  )
}
