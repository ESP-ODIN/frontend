// URLs de l'application.

export const ACCOUNT_ROUTES = {
  profile: "/me",
  settings: "/me/settings",
  dashboard: "/me/dashboard",
} as const

export function agentHref(agentId: string): string {
  return `/agents/${encodeURIComponent(agentId)}`
}

export function creatorHref(creatorId: string): string {
  return `/creators/${encodeURIComponent(creatorId)}`
}

export function userHref(userId: string): string {
  return `/users/${encodeURIComponent(userId)}`
}

export function tagHref(tag: string): string {
  return `/marketplace?tag=${encodeURIComponent(tag)}`
}

export function loginHref(next: string): string {
  return `/login?next=${encodeURIComponent(next)}`
}

export function shareAgentHref(agentName: string): string {
  return `/community?compose=1&agent=${encodeURIComponent(agentName)}`
}
