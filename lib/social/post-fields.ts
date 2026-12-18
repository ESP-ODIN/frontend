// Texte envoyé au service social : il n'accepte que content et media_url, donc le titre, le genre,
// les tags et les agents liés sont écrits dans le contenu, et relus par parsePost.

import { parsePost, POST_KINDS, toTag } from "@/lib/social/content"
import type { PostDraft } from "@/lib/social/types"

export function toPostContent(draft: PostDraft): string {
  const body = draft.content.trim()
  const title = draft.title?.trim() || null
  const inline = new Set(parsePost(body).tags)
  const kindTag = POST_KINDS.find((kind) => kind.id === draft.kind)?.tag
  const tags = [
    ...new Set(
      [kindTag, ...draft.tags, ...draft.agents]
        .filter((tag): tag is string => Boolean(tag))
        .map(toTag)
        .filter((tag) => tag && !inline.has(tag))
    ),
  ]
  return [title, body, tags.map((tag) => `#${tag}`).join(" ")]
    .filter(Boolean)
    .join("\n\n")
}
