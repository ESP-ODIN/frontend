// Actions serveur de la publication : import du dépôt, nom disponible, nouvel agent et nouvelle version.

"use server"

import { checkAgentName, getCreatorAgents } from "@/lib/api/catalog/agents"
import {
  createAgent,
  publishPackage,
  type PublishSecurityStatus,
} from "@/lib/api/catalog/publish"
import { ApiError, ApiUnavailableError, isApiError } from "@/lib/api/http"
import { getSessionAccount, getSessionToken } from "@/lib/auth/session"
import {
  archiveDigest,
  canonicalRepoUrl,
  fetchRepoFile,
  GitHubError,
  parseRepoSource,
  resolveCommit,
} from "@/lib/publish/github"
import { MANIFEST_FILES, readManifest } from "@/lib/publish/manifest-import"
import {
  toCreateAgentRequest,
  toPublishRequest,
  type Release,
} from "@/lib/publish/payload"
import type { Manifest, ScannedManifest } from "@/lib/publish/types"

type NameAvailability = { available: boolean }

export type RepositoryImport =
  | {
      found: true
      file: string
      scanned: ScannedManifest
      warnings: string[]
    }
  | { found: false }

type ImportResult =
  { ok: true; data: RepositoryImport } | { ok: false; error: string }

export type PublishOutcome = {
  id: string
  name: string
  version: string
  security: PublishSecurityStatus
  notices: string[]
}

type PublishResult =
  { ok: true; data: PublishOutcome } | { ok: false; error: string }

const SESSION_EXPIRED = "Your session has expired. Please sign in again."

function githubMessage(error: unknown): string {
  return error instanceof GitHubError
    ? error.message
    : "Unable to read this repository right now. Please try again."
}

// Lit le manifest du dépôt (odin.toml, sinon manifest.toml) au dernier commit.
export async function importRepositoryAction(
  repoUrl: string
): Promise<ImportResult> {
  const source = parseRepoSource(repoUrl)
  if (!source)
    return {
      ok: false,
      error: "Expected format: https://github.com/org/repo",
    }

  try {
    const commit = await resolveCommit(source)
    for (const file of MANIFEST_FILES) {
      const toml = await fetchRepoFile(source, commit, file)
      if (toml === null) continue
      const { scanned, warnings } = readManifest(toml)
      const readme = await fetchRepoFile(source, commit, scanned.readmeFile)
      if (readme === null)
        warnings.push(
          `${scanned.readmeFile} wasn't found: the agent page will have no README.`
        )
      return { ok: true, data: { found: true, file, scanned, warnings } }
    }
    return { ok: true, data: { found: false } }
  } catch (error) {
    return { ok: false, error: githubMessage(error) }
  }
}

export async function checkNameAvailabilityAction(
  name: string
): Promise<NameAvailability> {
  const token = await getSessionToken()
  if (!token) throw new Error(SESSION_EXPIRED)
  return { available: await checkAgentName(name.trim(), token) }
}

// Commit publié, empreinte de son archive et README, lus sur GitHub.
async function prepareRelease(manifest: Manifest): Promise<Release> {
  const source = parseRepoSource(manifest.package.repository)
  if (!source) throw new GitHubError("The GitHub repository link is invalid.")
  const commit = await resolveCommit(source)
  const [archive, readme] = await Promise.all([
    archiveDigest(source, commit),
    fetchRepoFile(source, commit, manifest.package.readme).catch(() => null),
  ])
  return {
    repoUrl: canonicalRepoUrl(source),
    commit,
    subdir: source.subdir,
    sha256: archive.sha256,
    sizeBytes: archive.sizeBytes,
    readme,
  }
}

function fieldOf(error: ApiError): string | undefined {
  const details = error.details
  if (details && typeof details === "object" && "field" in details)
    return String((details as { field: unknown }).field)
  return undefined
}

const FIELD_ERRORS: Record<string, string> = {
  version: "The version must be in semver format (e.g. 1.2.0), without a v.",
  repo_url: "The repository link must be https://github.com/org/repo.",
  subdir: "The folder of the agent in the repository is invalid.",
  commit_sha: "The commit read on GitHub was refused. Please try again.",
  sha256: "The archive read on GitHub was refused. Please try again.",
  manifest_json: "The manifest was refused by the marketplace.",
}

function publishError(error: unknown, version: string): string {
  if (error instanceof ApiUnavailableError)
    return "The marketplace is unreachable right now. Please try again later."
  if (!(error instanceof ApiError))
    return "Network error. Please try again later."
  if (error.status === 401) return SESSION_EXPIRED
  if (error.status === 403)
    return "Only the creator of this agent can publish its versions."
  if (error.status === 404)
    return "This agent doesn't exist on the marketplace anymore."
  if (error.status === 409)
    return `Version ${version} is already published: bump the version number.`
  if (error.status === 400) {
    const field = fieldOf(error)
    return (
      (field && FIELD_ERRORS[field]) ??
      "The marketplace rejected some fields. Check the form and try again."
    )
  }
  return "Publication failed on the marketplace side. Please try again later."
}

async function publishRelease(
  agentId: string,
  manifest: Manifest,
  release: Release,
  token: string,
  notices: string[]
): Promise<PublishResult> {
  const { name, version } = manifest.package
  try {
    const published = await publishPackage(
      toPublishRequest(manifest, release),
      token
    )
    return {
      ok: true,
      data: {
        id: agentId,
        name,
        version: published.data.version,
        security: published.security,
        notices,
      },
    }
  } catch (error) {
    return { ok: false, error: publishError(error, version) }
  }
}

export async function publishAgentAction(
  manifest: Manifest
): Promise<PublishResult> {
  const [account, token] = await Promise.all([
    getSessionAccount(),
    getSessionToken(),
  ])
  if (!account || !token) return { ok: false, error: SESSION_EXPIRED }

  let release: Release
  try {
    release = await prepareRelease(manifest)
  } catch (error) {
    return { ok: false, error: githubMessage(error) }
  }

  const notices = release.readme
    ? []
    : [`${manifest.package.readme} wasn't found: the agent page has no README.`]

  let agentId: string
  try {
    const agent = await createAgent(
      toCreateAgentRequest(manifest, release.readme),
      token
    )
    agentId = agent.id
  } catch (error) {
    if (!isApiError(error, 409)) {
      if (isApiError(error, 400))
        return {
          ok: false,
          error:
            "The marketplace refused the agent: check its name (3 to 255 characters) and the Package step.",
        }
      return { ok: false, error: publishError(error, manifest.package.version) }
    }
    // Le nom existe déjà : une publication interrompue après la création de
    // l'agent se reprend, à condition que l'agent soit à moi.
    const mine = await getCreatorAgents(account.id, token).catch(() => [])
    const existing = mine.find((agent) => agent.name === manifest.package.name)
    if (!existing)
      return {
        ok: false,
        error: "This name is already taken by another package.",
      }
    agentId = existing.id
  }

  return publishRelease(agentId, manifest, release, token, notices)
}

export async function publishVersionAction(
  agentId: string,
  manifest: Manifest
): Promise<PublishResult> {
  const token = await getSessionToken()
  if (!token) return { ok: false, error: SESSION_EXPIRED }

  let release: Release
  try {
    release = await prepareRelease(manifest)
  } catch (error) {
    return { ok: false, error: githubMessage(error) }
  }

  return publishRelease(agentId, manifest, release, token, [
    "The description and README of the agent page stay as they were: the marketplace has no route to update them yet.",
  ])
}
