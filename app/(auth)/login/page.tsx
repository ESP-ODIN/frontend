// Page de connexion.

import type { Metadata } from "next"

import { safeRedirectPath } from "@/lib/auth/redirect"

import { LoginCard } from "@/components/pages/auth/login/login-card"
import { isOAuthError } from "@/components/pages/auth/oauth/oauth-error"

type PageProps = {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>
}

export const metadata: Metadata = {
  title: "Log in — Odin",
  description: "Log in to your Odin account.",
}

export default async function Page({ searchParams }: PageProps) {
  const { next, error } = await searchParams

  return (
    <div className="flex min-h-[70vh] items-center justify-center py-12">
      <LoginCard
        redirectTo={safeRedirectPath(next)}
        error={isOAuthError(error) ? error : undefined}
      />
    </div>
  )
}
