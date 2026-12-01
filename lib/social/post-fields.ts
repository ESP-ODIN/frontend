// Champs structurés d'un post (titre, type, tags, agents par id) : envoyés à l'API social et relus depuis elle.

import { getMarketplaceAgents } from "@/lib/api/catalog/agents"
import type { ApiPost, CreatePostRequest } from "@/lib/api/social/posts"
import { kindFromTag, parsePost, POST_KINDS, toTag } from "@/lib/social/content"
import type { PostDraft, PostFields, PostKind } from "@/lib/social/types"

export type AgentIndex = {
  idByTag: Map<string, string>
  nameById: Map<string, string>
  idByName: Map<string, string>
}

export async function getAgentIndex(): Promise<AgentIndex> {
  const agents = await getMarketplaceAgents().catch(() => [])
  return {
    nameById: new Map(agents.map((agent) => [agent.id, agent.name])),
    idByName: new Map(agents.map((agent) => [agent.name, agent.id])),
    idByTag: new Map(agents.map((agent) => [toTag(agent.name), agent.id])),
  }
}

function toKind(kind: string | null | undefined): PostKind {
  return POST_KINDS.find((option) => option.id === kind)?.id ?? "general"
}

export function toPostFields(
  post: ApiPost,
  index: AgentIndex
): PostFields | undefined {
  const structured =
    post.kind != null ||
    post.title != null ||
    post.tags != null ||
    post.agent_ids != null
  if (!structured) return undefined
  return {
    title: post.title?.trim() || null,
    kind: toKind(post.kind),
    tags: post.tags ?? [],
    agents: (post.agent_ids ?? []).flatMap(
      (id) => index.nameById.get(id) ?? []
    ),
  }
}

export function toCreateRequest(
  draft: PostDraft,
  content: string,
  index: AgentIndex
): CreatePostRequest {
  const inline = parsePost(content).tags
  const agentIds = new Set(
    draft.agents.flatMap((name) => index.idByName.get(name) ?? [])
  )
  const tags = new Set(draft.tags.map(toTag))
  for (const tag of inline) {
    const agentId = index.idByTag.get(tag)
    if (agentId) agentIds.add(agentId)
    else if (!kindFromTag(tag)) tags.add(tag)
  }
  return {
    title: draft.title?.trim() || null,
    kind: draft.kind,
    content,
    tags: [...tags],
    agent_ids: [...agentIds],
    media_url: draft.mediaUrl?.trim() || undefined,
  }
}
