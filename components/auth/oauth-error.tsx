// Message affiché sur la page de connexion quand la connexion Google / GitHub a échoué.

import { TriangleAlert } from "lucide-react"

import type { OAuthError } from "@/lib/navigation/routes"

const MESSAGES: Record<OAuthError, string> = {
  oauth_denied:
    "The sign-in was cancelled. You can try again or use your email.",
  oauth_failed: "We couldn't sign you in with this provider. Please try again.",
  oauth_unavailable:
    "Signing in with Google or GitHub isn't available yet. Use your email for now.",
}

export function isOAuthError(value: unknown): value is OAuthError {
  return typeof value === "string" && value in MESSAGES
}

export function OAuthErrorMessage({ error }: { error: OAuthError }) {
  return (
    <p
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
    >
      <TriangleAlert className="mt-0.5 size-4 shrink-0" />
      {MESSAGES[error]}
    </p>
  )
}
