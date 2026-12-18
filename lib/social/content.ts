// Analyse du texte d'un post : titre, hashtags, liens, genre.

import type { PostFields, PostKind } from "@/lib/social/types"

export const MAX_POST_LENGTH = 2000
export const MAX_TITLE_LENGTH = 140
export const MAX_COMMENT_LENGTH = 2000
const MAX_MEDIA_URL_LENGTH = 255

export const POST_KINDS: {
  id: PostKind
  label: string
  filterLabel: string
  tag: string | null
}[] = [
  { id: "general", label: "General", filterLabel: "General", tag: null },
  { id: "faq", label: "FAQ", filterLabel: "FAQ", tag: "faq" },
  {
    id: "tutorial",
    label: "Tutorial",
    filterLabel: "Tutorials",
    tag: "tutorial",
  },
  { id: "rex", label: "REX", filterLabel: "REX", tag: "rex" },
  { id: "bug", label: "Bug/Help", filterLabel: "Bug/Help", tag: "bug" },
]

const KIND_BY_TAG: Record<string, PostKind> = {
  faq: "faq",
  question: "faq",
  tutorial: "tutorial",
  howto: "tutorial",
  rex: "rex",
  report: "rex",
  bug: "bug",
  help: "bug",
  issue: "bug",
}

export function kindFromTag(tag: string): PostKind | null {
  return KIND_BY_TAG[tag] ?? null
}

const HASHTAG_RE = /(^|[\s(])#([\p{L}\p{N}][\p{L}\p{N}_-]{0,39})/gu
const TAGS_LINE_RE = /^(?:\s*#[\p{L}\p{N}][\p{L}\p{N}_-]{0,39})+\s*$/u

export function toTag(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}_-]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
}

export type ParsedPost = {
  title: string | null
  body: string
  tags: string[]
  kind: PostKind
}

const CODE_BLOCK_RE = /```([\w+-]*)[^\S\n]*\n?([\s\S]*?)```/g

type BodySegment =
  | { type: "text"; value: string }
  | { type: "code"; language: string; value: string }

export function splitCodeBlocks(body: string): BodySegment[] {
  const segments: BodySegment[] = []
  let last = 0
  for (const match of body.matchAll(CODE_BLOCK_RE)) {
    const start = match.index ?? 0
    const before = body.slice(last, start).trim()
    if (before) segments.push({ type: "text", value: before })
    segments.push({
      type: "code",
      language: match[1],
      value: match[2].replace(/\n$/, ""),
    })
    last = start + match[0].length
  }
  const rest = body.slice(last).trim()
  if (rest) segments.push({ type: "text", value: rest })
  return segments
}

function withoutCode(text: string): string {
  return text.replace(CODE_BLOCK_RE, " ").replace(/`[^`\n]+`/g, " ")
}

export function parsePostFields(
  content: string,
  fields: PostFields
): ParsedPost {
  const body = content.replace(/\r\n/g, "\n").trim()
  const inline = [...withoutCode(body).matchAll(HASHTAG_RE)].map((m) =>
    m[2].toLowerCase()
  )
  return {
    title: fields.title,
    body,
    kind: fields.kind,
    tags: [
      ...new Set([...fields.tags, ...fields.agents.map(toTag), ...inline]),
    ],
  }
}

export function parsePost(content: string): ParsedPost {
  const text = content.replace(/\r\n/g, "\n").trim()
  const tags = [
    ...new Set(
      [...withoutCode(text).matchAll(HASHTAG_RE)].map((m) => m[2].toLowerCase())
    ),
  ]
  const kind = tags.map((tag) => KIND_BY_TAG[tag]).find(Boolean) ?? "general"

  const paragraphs = text.startsWith("```") ? [text] : text.split(/\n{2,}/)
  if (
    paragraphs.length > 1 &&
    TAGS_LINE_RE.test(paragraphs[paragraphs.length - 1])
  ) {
    paragraphs.pop()
  }
  let title: string | null = null
  if (
    paragraphs.length > 1 &&
    !paragraphs[0].includes("\n") &&
    paragraphs[0].length <= MAX_TITLE_LENGTH &&
    !TAGS_LINE_RE.test(paragraphs[0])
  ) {
    title = paragraphs.shift()!.trim()
  }

  return { title, body: paragraphs.join("\n\n").trim(), tags, kind }
}

type ContentToken =
  | { type: "text"; value: string }
  | { type: "tag"; value: string }
  | { type: "mention"; value: string }
  | { type: "link"; value: string }
  | { type: "code"; value: string }

const TOKEN_RE =
  /(https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"])|`([^`\n]+)`|(^|[\s(])([#@])([\p{L}\p{N}][\p{L}\p{N}_.-]{0,39})/gu

export function tokenize(text: string): ContentToken[] {
  const tokens: ContentToken[] = []
  let last = 0
  const pushText = (end: number) => {
    if (end > last) tokens.push({ type: "text", value: text.slice(last, end) })
  }

  for (const match of text.matchAll(TOKEN_RE)) {
    const start = match.index ?? 0
    const [whole, link, code, lead = "", sigil, word] = match
    if (link || code !== undefined) {
      pushText(start)
      tokens.push(
        link ? { type: "link", value: link } : { type: "code", value: code }
      )
      last = start + whole.length
      continue
    }
    const tokenStart = start + lead.length
    const value =
      sigil === "#"
        ? word.split(".")[0].toLowerCase()
        : word.replace(/\.+$/, "")
    pushText(tokenStart)
    tokens.push({ type: sigil === "#" ? "tag" : "mention", value })
    last = tokenStart + 1 + value.length
  }
  pushText(text.length)
  return tokens
}

export function isMediaUrlValid(url: string): boolean {
  if (!url) return true
  if (url.length > MAX_MEDIA_URL_LENGTH) return false
  try {
    return new URL(url).protocol === "https:"
  } catch {
    return false
  }
}
