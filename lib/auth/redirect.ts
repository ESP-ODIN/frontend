// Validation de la page de retour après connexion.

const DEFAULT_AUTH_REDIRECT = "/marketplace"

export function safeRedirectPath(
  next: string | string[] | null | undefined
): string {
  if (
    typeof next !== "string" ||
    !next.startsWith("/") ||
    next.startsWith("//")
  ) {
    return DEFAULT_AUTH_REDIRECT
  }
  return next
}
