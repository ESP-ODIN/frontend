/**
 * Réactions emoji sur les posts (plusieurs emojis possibles par personne, comme sur GitHub).
 *
 * Mock : l'API social n'a pas de route de réactions (seulement les likes). Tes réactions vivent
 * dans le localStorage de ce navigateur, et celles « des autres » n'existent que sur les posts de
 * démo (générées à partir de l'id). Pour brancher l'API, remplacer `loadReactions` et
 * `toggleReaction` par les appels réseau : les composants ne consomment que `PostReaction[]`.
 */
const STORAGE_KEY = "odin:post-reactions:v2"

export const REACTIONS_NOTE =
  "emoji reactions: yours are stored in this browser's localStorage, other people's are faked on demo posts only. The social API has no reactions route, so nobody else sees them"

/** Ce que l'API devra renvoyer par post : un compteur par emoji et si j'en fais partie. */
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

type MyReactions = Record<string, string[]>

function readMine(): MyReactions {
  if (typeof window === "undefined") return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as MyReactions) : {}
  } catch {
    return {}
  }
}

function writeMine(all: MyReactions) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
  } catch {}
}

const DEMO_POOL = ["👍", "🔥", "🚀", "❤️", "🎉", "😂", "🤯", "👀", "💯", "🙏"]

/** Réactions « des autres » stables pour un post de démo : même id, mêmes réactions. */
function demoReactions(postId: string): Map<string, number> {
  const counts = new Map<string, number>()
  if (!postId.startsWith("demo-")) return counts
  let seed = [...postId].reduce(
    (acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0,
    7
  )
  const next = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32
  const kinds = 1 + Math.floor(next() * 4)
  for (let i = 0; i < kinds; i++) {
    const emoji = DEMO_POOL[Math.floor(next() * DEMO_POOL.length)]
    counts.set(emoji, (counts.get(emoji) ?? 0) + 1 + Math.floor(next() * 12))
  }
  return counts
}

function merge(postId: string, mine: string[]): PostReaction[] {
  const others = demoReactions(postId)
  // Ordre d'arrivée, pas de tri par compteur : une pastille ne bouge pas sous le curseur au clic.
  const emojis = [...new Set([...others.keys(), ...mine])]
  return emojis.map((emoji) => {
    const reactedByMe = mine.includes(emoji)
    return {
      emoji,
      reactedByMe,
      count: (others.get(emoji) ?? 0) + (reactedByMe ? 1 : 0),
    }
  })
}

export function loadReactions(postId: string): PostReaction[] {
  return merge(postId, readMine()[postId] ?? [])
}

/** Ajoute ou retire ma réaction `emoji` sur le post, et renvoie l'état à jour. */
export function toggleReaction(postId: string, emoji: string): PostReaction[] {
  const all = readMine()
  const mine = all[postId] ?? []
  const next = mine.includes(emoji)
    ? mine.filter((item) => item !== emoji)
    : [...mine, emoji]
  if (next.length) all[postId] = next
  else delete all[postId]
  writeMine(all)
  return merge(postId, next)
}

const EMOJI_RE = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u

/**
 * Premier emoji d'un texte saisi librement (clavier emoji de l'OS, copier-coller), en gardant les
 * séquences composées (👍🏽, 👨‍💻, drapeaux). null si le texte n'en contient pas.
 */
export function firstEmoji(text: string): string | null {
  const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" })
  for (const { segment } of segmenter.segment(text)) {
    if (EMOJI_RE.test(segment)) return segment
  }
  return null
}
