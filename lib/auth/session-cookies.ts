// Noms et options des cookies de session.

export const SESSION_COOKIE = "odin_session"
export const REFRESH_COOKIE = "odin_refresh"
// Copie du compte renvoyé à la connexion : l'API auth n'a pas de route GET /me.
export const ACCOUNT_COOKIE = "odin_account"

export const SESSION_COOKIES = [SESSION_COOKIE, REFRESH_COOKIE, ACCOUNT_COOKIE]

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24,
} as const
