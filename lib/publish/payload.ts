// Conversion du manifest en bodies pour POST /agents et POST /packages/publish.

import type {
  CreateAgentRequest,
  PublishPackageRequest,
} from "@/lib/api/catalog/publish"
import { stringifyManifestToml } from "@/lib/publish/manifest-toml"
import type { Manifest } from "@/lib/publish/types"

// Ce que la publication a lu sur GitHub : dépôt, commit, dossier et archive.
export type Release = {
  repoUrl: string
  commit: string
  subdir: string | null
  sha256: string
  sizeBytes: number
  readme: string | null
}

export function toCreateAgentRequest(
  manifest: Manifest,
  readmeMarkdown: string | null
): CreateAgentRequest {
  const { package: pkg, run } = manifest
  return {
    name: pkg.name,
    category: pkg.category,
    agent_type: pkg.type,
    runtime: run.runtime,
    description: pkg.description.trim() || undefined,
    readme_markdown: readmeMarkdown?.trim() || undefined,
  }
}

export function toPublishRequest(
  manifest: Manifest,
  release: Release
): PublishPackageRequest {
  const { package: pkg } = manifest
  return {
    name: pkg.name,
    version: pkg.version,
    repo_url: release.repoUrl,
    commit_sha: release.commit,
    sha256: release.sha256,
    size_bytes: release.sizeBytes,
    changelog: pkg.changelog.trim() || undefined,
    manifest_toml: stringifyManifestToml(manifest),
    manifest_json: manifest,
    subdir: release.subdir ?? undefined,
  }
}
