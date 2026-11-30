/**
 * Espace privé du compte connecté, sous /me (protégé par le proxy). Les profils publics restent sur
 * /users/[id] et /creators/[id].
 */
export const ACCOUNT_ROUTES = {
  profile: "/me",
  settings: "/me/settings",
  dashboard: "/me/dashboard",
} as const
