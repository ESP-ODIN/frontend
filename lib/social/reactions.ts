// Réactions emoji : format, réactions rapides, détection d'emoji.

export type PostReaction = {
  emoji: string
  count: number
  reactedByMe: boolean
}

export const QUICK_REACTIONS = [
  { emoji: "👍", label: "Thumbs up" },
  { emoji: "❤️", label: "Heart" },
  { emoji: "🔥", label: "Fire" },
  { emoji: "🚀", label: "Rocket" },
  { emoji: "🎉", label: "Party" },
  { emoji: "😂", label: "Laugh" },
] as const

const EMOJI_RE = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u

export function firstEmoji(text: string): string | null {
  const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" })
  for (const { segment } of segmenter.segment(text)) {
    if (EMOJI_RE.test(segment)) return segment
  }
  return null
}
