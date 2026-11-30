import Link from "next/link"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { ArrowLeft } from "lucide-react"

import { getCurrentUser } from "@/lib/auth/current-user"
import { ACCOUNT_ROUTES } from "@/lib/navigation/account-routes"
import { SettingsPanel } from "@/components/profile/settings-panel"

export const metadata: Metadata = {
  title: "Settings — Odin",
  description: "Your public profile, email, password and account.",
}

/** Réglages du compte connecté. */
export default async function Page() {
  const account = await getCurrentUser()
  // Le proxy redirige déjà sans cookie ; ici on couvre un cookie présent mais illisible.
  if (!account) redirect(`/login?next=${ACCOUNT_ROUTES.settings}`)

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 py-6 lg:py-8">
      <div className="flex flex-col gap-2">
        <Link
          href={ACCOUNT_ROUTES.profile}
          className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft aria-hidden className="size-4" /> Back to profile
        </Link>
        <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
          Settings
        </h1>
      </div>
      <SettingsPanel user={account} />
    </div>
  )
}
