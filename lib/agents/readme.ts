// Ancres et sommaire du README d'un agent (titres de niveau 2 et 3).

export type ReadmeHeading = { id: string; text: string; level: 2 | 3 }

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
}

function plainText(markdown: string): string {
  return markdown
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .trim()
}

export function readmeOutline(markdown: string): ReadmeHeading[] {
  const headings: ReadmeHeading[] = []
  let inCode = false
  for (const line of markdown.split("\n")) {
    if (line.trimStart().startsWith("```")) inCode = !inCode
    if (inCode) continue
    const match = line.match(/^(#{2,3})\s+(.+?)\s*#*\s*$/)
    if (!match) continue
    const text = plainText(match[2])
    headings.push({ id: slugify(text), text, level: match[1].length as 2 | 3 })
  }
  return headings
}
