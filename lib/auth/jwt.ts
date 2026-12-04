// Lecture des claims d'un JWT d'accès, sans vérifier la signature : sert
// seulement à savoir qui est connecté et quand le token expire. Les services
// du backend vérifient la signature eux-mêmes.

export type AccessClaims = {
  id: string
  email: string | null
  exp: number | null
}

export function readAccessClaims(
  token: string | undefined
): AccessClaims | null {
  const payload = token?.split(".")[1]
  if (!payload) return null
  try {
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    const claims = JSON.parse(json) as {
      id?: unknown
      email?: unknown
      exp?: unknown
    }
    if (typeof claims.id !== "string") return null
    return {
      id: claims.id,
      email: typeof claims.email === "string" ? claims.email : null,
      exp: typeof claims.exp === "number" ? claims.exp : null,
    }
  } catch {
    return null
  }
}

// Vrai si le token expire dans moins de `marginSeconds` (ou a déjà expiré).
export function expiresWithin(claims: AccessClaims, marginSeconds: number) {
  return (
    claims.exp !== null && claims.exp * 1000 - Date.now() < marginSeconds * 1000
  )
}
