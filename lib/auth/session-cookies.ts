// Noms et options des cookies de session.

export const SESSION_COOKIE = "odin_session"
export const REFRESH_COOKIE = "odin_refresh"

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24,
} as const
