// Validation et mise en forme des liens GitHub.

const GITHUB_URL_RE =
  /^https:\/\/github\.com\/[A-Za-z0-9-]{1,39}(\/[A-Za-z0-9._-]+)*\/?$/

export function isGithubUrlValid(value: string): boolean {
  return value === "" || GITHUB_URL_RE.test(value)
}

export function normalizeGithubUrl(input: string): string {
  const value = input.trim().replace(/\/+$/, "")
  if (!value) return ""
  const path = value
    .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "")
    .replace(/^@/, "")
  return `https://github.com/${path}`
}

export function githubLabel(url: string): string {
  return url.replace(/^https:\/\/github\.com\//, "")
}
