// Page 404 globale.

import type { Metadata } from "next"

import { isAuthenticated } from "@/lib/auth/session"
import { getAccountDisplay } from "@/lib/auth/current-user"
import { appNavLinks } from "@/lib/navigation/nav-links"

import { FloatingNav } from "@/components/layout/nav/floating-nav"
import { NotFoundScreen } from "@/components/shared/status/not-found-screen"

export const metadata: Metadata = {
  title: "Page not found — Odin",
}

export default async function NotFound() {
  return (
    <main className="pt-24 sm:pt-28">
      <FloatingNav
        links={appNavLinks}
        showCta={false}
        isLoggedIn={await isAuthenticated()}
        account={await getAccountDisplay()}
      />
      <NotFoundScreen />
    </main>
  )
}
