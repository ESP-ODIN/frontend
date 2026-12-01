// URLs de l'application : chaque lien du site passe par ici, jamais de chemin écrit à la main.

export const ROUTES = {
  home: "/",
  marketplace: "/marketplace",
  community: "/community",
  publish: "/publish",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
} as const

export const ACCOUNT_ROUTES = {
  profile: "/me",
  settings: "/me/settings",
  dashboard: "/me/dashboard",
} as const

export const PAGE_PREFIXES = {
  agent: "/agents",
  creator: "/creators",
  user: "/users",
} as const

export const AUTH_PAGES: string[] = [
  ROUTES.login,
  ROUTES.register,
  ROUTES.forgotPassword,
  ROUTES.resetPassword,
]

export const PROTECTED_PAGES: string[] = [
  ROUTES.publish,
  ACCOUNT_ROUTES.profile,
]

export function agentHref(agentId: string): string {
  return `${PAGE_PREFIXES.agent}/${encodeURIComponent(agentId)}`
}

export function creatorHref(creatorId: string): string {
  return `${PAGE_PREFIXES.creator}/${encodeURIComponent(creatorId)}`
}

export function userHref(userId: string): string {
  return `${PAGE_PREFIXES.user}/${encodeURIComponent(userId)}`
}

export function tagHref(tag: string): string {
  return `${ROUTES.marketplace}?tag=${encodeURIComponent(tag)}`
}

export function marketplaceSearchHref(query: string): string {
  return `${ROUTES.marketplace}?q=${encodeURIComponent(query)}`
}

export function loginHref(next: string): string {
  return `${ROUTES.login}?next=${encodeURIComponent(next)}`
}

export function composePostHref(agentName?: string): string {
  const params = new URLSearchParams({ compose: "1" })
  if (agentName) params.set("agent", agentName)
  return `${ROUTES.community}?${params}`
}

export function communityPostHref(postId: string): string {
  return `${ROUTES.community}?post=${encodeURIComponent(postId)}`
}
