// Coloration syntaxique légère : commentaires, chaînes, nombres et mots-clés des langages courants.

export type CodeToken = {
  type: "plain" | "comment" | "string" | "number" | "keyword"
  value: string
}

const KEYWORDS = new Set(
  `as async await break case catch class const continue def default defer del do elif else enum except export extends false finally fn for from func function go if impl import in interface let match mut new nil none null of package pass pub raise return self static struct super switch this throw true try type undefined use var void while with yield`.split(
    " "
  )
)

const HASH_COMMENT_LANGUAGES = new Set([
  "bash",
  "sh",
  "shell",
  "zsh",
  "python",
  "py",
  "ruby",
  "rb",
  "yaml",
  "yml",
  "toml",
  "dockerfile",
])

export function highlightCode(code: string, language = ""): CodeToken[] {
  const hashComments = HASH_COMMENT_LANGUAGES.has(language.toLowerCase())
  const pattern = new RegExp(
    [
      String.raw`(\/\/[^\n]*|\/\*[\s\S]*?\*\/${hashComments ? String.raw`|#[^\n]*` : ""})`,
      String.raw`("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\x60(?:\\.|[^\x60\\])*\x60)`,
      String.raw`(\b\d+(?:\.\d+)?\b)`,
      String.raw`(\b[A-Za-z_]\w*\b)`,
    ].join("|"),
    "g"
  )

  const tokens: CodeToken[] = []
  let last = 0
  const push = (type: CodeToken["type"], value: string) => {
    const previous = tokens.at(-1)
    if (previous && previous.type === type) previous.value += value
    else tokens.push({ type, value })
  }

  for (const match of code.matchAll(pattern)) {
    const start = match.index ?? 0
    if (start > last) push("plain", code.slice(last, start))
    const [value, comment, string, number, word] = match
    if (comment) push("comment", value)
    else if (string) push("string", value)
    else if (number) push("number", value)
    else push(KEYWORDS.has(word.toLowerCase()) ? "keyword" : "plain", value)
    last = start + value.length
  }
  if (last < code.length) push("plain", code.slice(last))
  return tokens
}
