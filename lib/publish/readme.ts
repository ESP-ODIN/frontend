// Récupération du README d'un dépôt GitHub public.

const README_FETCH_TIMEOUT_MS = 5000
const GITHUB_REPO_RE =
  /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/

export async function fetchReadmeMarkdown(
  repoUrl: string,
  readmeFile: string
): Promise<string | null> {
  const match = repoUrl.trim().match(GITHUB_REPO_RE)
  if (!match) return null

  const [, owner, repo] = match
  const path = readmeFile.split("/").map(encodeURIComponent).join("/")
  try {
    const response = await fetch(
      `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${path}`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(README_FETCH_TIMEOUT_MS),
      }
    )
    return response.ok ? await response.text() : null
  } catch {
    return null
  }
}
