// Service auth : POST /refresh, échange le refresh token contre une nouvelle
// paire de tokens. Le refresh token envoyé est révoqué (rotation), et en
// réutiliser un déjà révoqué révoque tous ceux du compte.

import { ApiError, apiData } from "@/lib/api/http"

export type RefreshOutcome =
  | { status: "refreshed"; token: string; refreshToken: string }
  // Refresh token inconnu, expiré ou révoqué : la session est terminée.
  | { status: "invalid" }
  // Service injoignable ou erreur serveur : on garde la session telle quelle.
  | { status: "unavailable" }

type ApiTokens = { access_token?: string; refresh_token?: string }

export async function refreshTokens(
  refreshToken: string
): Promise<RefreshOutcome> {
  try {
    const tokens = await apiData<ApiTokens>("auth", "/refresh", {
      method: "POST",
      body: { refresh_token: refreshToken },
      timeoutMs: 5000,
    })
    if (!tokens?.access_token || !tokens.refresh_token)
      return { status: "unavailable" }
    return {
      status: "refreshed",
      token: tokens.access_token,
      refreshToken: tokens.refresh_token,
    }
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 400 || error.status === 401)
    )
      return { status: "invalid" }
    return { status: "unavailable" }
  }
}
