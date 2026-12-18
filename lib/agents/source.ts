// Dépôt GitHub d'une version, retrouvé depuis l'archive que la marketplace garde (repo_link).

const ARCHIVE_RE =
  /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)\/archive\/([0-9a-f]{40})\.tar\.gz$/i

export type VersionSource = {
  repoUrl: string
  commit: string
  treeUrl: string
}

export function versionSource(
  repoLink: string | undefined,
  subdir?: string
): VersionSource | null {
  const match = repoLink?.match(ARCHIVE_RE)
  if (!match) return null
  const [, owner, repo, commit] = match
  const repoUrl = `https://github.com/${owner}/${repo}`
  const path = subdir
    ? `/${subdir.split("/").map(encodeURIComponent).join("/")}`
    : ""
  return { repoUrl, commit, treeUrl: `${repoUrl}/tree/${commit}${path}` }
}
