// Limite du nombre de tags affichés par agent.

const MAX_AGENT_TAGS = 4

export function limitTags(tags: string[] | undefined): string[] {
  return (tags ?? []).slice(0, MAX_AGENT_TAGS)
}
