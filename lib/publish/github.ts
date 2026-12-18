// Lecture d'un dépôt GitHub public (commit, fichiers, archive) pour importer et publier un agent. Serveur uniquement.

import { createHash } from "node:crypto"

const API_TIMEOUT_MS = 6000
const FILE_TIMEOUT_MS = 6000
const ARCHIVE_TIMEOUT_MS = 30_000
export const MAX_ARCHIVE_MB = 50
const MAX_ARCHIVE_BYTES = MAX_ARCHIVE_MB * 1024 * 1024

const REPO_PART_RE = /^[A-Za-z0-9_.-]+$/
const SUBDIR_PART_RE = /^[A-Za-z0-9._-]+$/
const COMMIT_RE = /^[0-9a-f]{40}$/

// Dépôt, branche (ou tag) et dossier de l'agent dans le dépôt.
export type RepoSource = {
  owner: string
  repo: string
  ref: string | null
  subdir: string | null
}

export class GitHubError extends Error {}

// https://github.com/<owner>/<repo>, ou /tree/<branche>/<dossier> pour un agent dans un sous-dossier.
export function parseRepoSource(url: string): RepoSource | null {
  let parsed: URL
  try {
    parsed = new URL(url.trim())
  } catch {
    return null
  }
  if (
    parsed.protocol !== "https:" ||
    parsed.hostname.toLowerCase() !== "github.com" ||
    parsed.search ||
    parsed.hash
  )
    return null

  const [owner, rawRepo, ...rest] = parsed.pathname
    .split("/")
    .filter(Boolean)
    .map((part) => decodeURIComponent(part))
  const repo = rawRepo?.replace(/\.git$/, "")
  if (
    !owner ||
    !repo ||
    !REPO_PART_RE.test(owner) ||
    !REPO_PART_RE.test(repo) ||
    repo === "." ||
    repo === ".."
  )
    return null
  if (rest.length === 0) return { owner, repo, ref: null, subdir: null }

  const [tree, ref, ...dirs] = rest
  if (tree !== "tree" || !ref) return null
  if (
    dirs.some((dir) => dir === "." || dir === ".." || !SUBDIR_PART_RE.test(dir))
  )
    return null
  return { owner, repo, ref, subdir: dirs.length > 0 ? dirs.join("/") : null }
}

export function canonicalRepoUrl({ owner, repo }: RepoSource): string {
  return `https://github.com/${owner}/${repo}`
}

function githubHeaders(accept: string): HeadersInit {
  const token = process.env.GITHUB_TOKEN
  return {
    Accept: accept,
    "User-Agent": "odin-frontend",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

function encodePath(path: string): string {
  return path.split("/").map(encodeURIComponent).join("/")
}

// SHA complet du dernier commit de la branche (ou de la branche par défaut).
export async function resolveCommit(source: RepoSource): Promise<string> {
  const ref = encodeURIComponent(source.ref ?? "HEAD")
  const response = await fetch(
    `https://api.github.com/repos/${source.owner}/${source.repo}/commits/${ref}`,
    {
      headers: githubHeaders("application/vnd.github.sha"),
      cache: "no-store",
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    }
  ).catch(() => null)

  if (!response)
    throw new GitHubError("GitHub is unreachable right now. Please try again.")
  if (response.status === 404 || response.status === 422)
    throw new GitHubError(
      source.ref
        ? `Branch "${source.ref}" not found. The repository must be public.`
        : "Repository not found. It must be public."
    )
  if (response.status === 403 || response.status === 429)
    throw new GitHubError(
      "GitHub's rate limit was reached. Please try again in a few minutes."
    )
  if (response.status === 409)
    throw new GitHubError("This repository is empty.")
  if (!response.ok)
    throw new GitHubError("GitHub didn't answer as expected. Please try again.")

  const sha = (await response.text()).trim().toLowerCase()
  if (!COMMIT_RE.test(sha))
    throw new GitHubError("GitHub didn't answer as expected. Please try again.")
  return sha
}

// Contenu d'un fichier du dossier de l'agent, à ce commit ; null s'il n'existe pas.
export async function fetchRepoFile(
  source: RepoSource,
  commit: string,
  path: string
): Promise<string | null> {
  const fullPath = [source.subdir, path].filter(Boolean).join("/")
  const response = await fetch(
    `https://raw.githubusercontent.com/${source.owner}/${source.repo}/${commit}/${encodePath(fullPath)}`,
    { cache: "no-store", signal: AbortSignal.timeout(FILE_TIMEOUT_MS) }
  ).catch(() => null)

  if (!response)
    throw new GitHubError("GitHub is unreachable right now. Please try again.")
  if (response.status === 404) return null
  if (!response.ok)
    throw new GitHubError("Unable to read the repository. Please try again.")
  return response.text()
}

// Empreinte et taille de l'archive du commit, celle que la marketplace donne à télécharger.
export async function archiveDigest(
  source: RepoSource,
  commit: string
): Promise<{ sha256: string; sizeBytes: number }> {
  const response = await fetch(
    `${canonicalRepoUrl(source)}/archive/${commit}.tar.gz`,
    { cache: "no-store", signal: AbortSignal.timeout(ARCHIVE_TIMEOUT_MS) }
  ).catch(() => null)

  if (!response?.ok || !response.body)
    throw new GitHubError(
      "Unable to download the repository archive from GitHub. Please try again."
    )

  const hash = createHash("sha256")
  const reader = response.body.getReader()
  let sizeBytes = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      sizeBytes += value.byteLength
      if (sizeBytes > MAX_ARCHIVE_BYTES) {
        await reader.cancel()
        throw new GitHubError(
          `The repository archive is larger than ${MAX_ARCHIVE_MB} MB.`
        )
      }
      hash.update(value)
    }
  } catch (error) {
    if (error instanceof GitHubError) throw error
    throw new GitHubError(
      "The download of the repository archive was interrupted. Please try again."
    )
  }
  return { sha256: hash.digest("hex"), sizeBytes }
}
