// Rafraîchissement de la session, appelé par le proxy avant chaque page ou
// action serveur : le token d'accès ne vit que quelques minutes, le refresh
// token bien plus longtemps.

import { refreshTokens, type RefreshOutcome } from "@/lib/api/auth/refresh"
import { expiresWithin, readAccessClaims } from "@/lib/auth/jwt"

// On rafraîchit un peu avant l'expiration, pour qu'un token ne meure pas
// pendant le rendu de la page.
const REFRESH_MARGIN_SECONDS = 60

// Une page déclenche souvent plusieurs requêtes en même temps (page, préchargements,
// actions). Elles doivent partager le même échange : envoyer deux fois le même
// refresh token ferait révoquer toute la session par le backend.
const SHARED_RESULT_MS = 30_000
const pending = new Map<
  string,
  { at: number; outcome: Promise<RefreshOutcome> }
>()

function sharedRefresh(refreshToken: string): Promise<RefreshOutcome> {
  const now = Date.now()
  for (const [key, entry] of pending)
    if (now - entry.at > SHARED_RESULT_MS) pending.delete(key)

  const existing = pending.get(refreshToken)
  if (existing) return existing.outcome
  const outcome = refreshTokens(refreshToken)
  pending.set(refreshToken, { at: now, outcome })
  return outcome
}

export type SessionUpdate =
  | { status: "unchanged" }
  | { status: "refreshed"; token: string; refreshToken: string }
  | { status: "signed-out" }

export async function updateSession(
  token: string | undefined,
  refreshToken: string | undefined
): Promise<SessionUpdate> {
  if (!token && !refreshToken) return { status: "unchanged" }

  const claims = readAccessClaims(token)
  if (claims && !expiresWithin(claims, REFRESH_MARGIN_SECONDS))
    return { status: "unchanged" }
  if (!refreshToken) return { status: "signed-out" }

  const outcome = await sharedRefresh(refreshToken)
  if (outcome.status === "refreshed") return outcome
  if (outcome.status === "invalid") return { status: "signed-out" }
  return { status: "unchanged" }
}
