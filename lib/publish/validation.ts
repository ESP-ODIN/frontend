// Validation des champs du formulaire de publication.

import { MAX_TAGS } from "@/lib/publish/constants"
import type {
  NameCheckStatus,
  PackageSection,
  PermissionsSection,
  PublishFormData,
  RunSection,
  SourceSection,
  TerminalSection,
} from "@/lib/publish/types"

export const PACKAGE_NAME_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/
const SEMVER_REGEX = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/
// Dépôt GitHub, éventuellement avec la branche et le dossier de l'agent (…/tree/main/agents/mon-agent).
const GITHUB_REPO_URL_REGEX =
  /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+?(?:\.git)?(?:\/tree\/[^\s/?#]+(?:\/[\w.-]+)*)?\/?$/
const COMMAND_NAME_REGEX = /^[\w.+-]+$/
const ENV_VAR_NAME_REGEX = /^[A-Z][A-Z0-9_]*$/

// La marketplace demande en plus 3 à 255 caractères.
export function isPackageNameFormatValid(name: string): boolean {
  return name.length >= 3 && name.length <= 255 && PACKAGE_NAME_REGEX.test(name)
}

export function isSemverValid(version: string): boolean {
  return SEMVER_REGEX.test(version)
}

function semverParts(version: string): number[] {
  return version
    .split(/[-+]/)[0]
    .split(".")
    .map((part) => Number(part))
}

export function isVersionNewer(version: string, previous: string): boolean {
  if (!isSemverValid(version)) return false
  const next = semverParts(version)
  const prev = semverParts(previous)
  for (let i = 0; i < 3; i++) {
    if (next[i] !== prev[i]) return next[i] > prev[i]
  }
  return false
}

export function isGithubRepoUrlValid(url: string): boolean {
  return GITHUB_REPO_URL_REGEX.test(url.trim())
}

export function isCommandNameValid(command: string): boolean {
  return COMMAND_NAME_REGEX.test(command)
}

export function isEnvVarNameValid(name: string): boolean {
  return ENV_VAR_NAME_REGEX.test(name)
}

function isManifestSourceReady(source: SourceSection): boolean {
  return source.kind !== "" && source.scannedRepoUrl === source.repoUrl
}

export function isSourceStepValid(source: SourceSection): boolean {
  return isGithubRepoUrlValid(source.repoUrl) && isManifestSourceReady(source)
}

function isDescriptionValid(description: string): boolean {
  return description.trim().length > 0 && description.length <= 120
}

export function isPackageStepValid(
  pkg: PackageSection,
  nameCheckStatus: NameCheckStatus
): boolean {
  return (
    isPackageNameFormatValid(pkg.name) &&
    nameCheckStatus === "available" &&
    isSemverValid(pkg.version) &&
    isDescriptionValid(pkg.description) &&
    pkg.type.length > 0 &&
    pkg.category.length > 0 &&
    pkg.tags.length <= MAX_TAGS &&
    pkg.changelog.trim().length > 0
  )
}

export function isRunStepValid(run: RunSection): boolean {
  return run.runtime.length > 0 && run.entrypoint.trim().length > 0
}

function isTerminalAccessValid(terminal: TerminalSection): boolean {
  return terminal.access !== "restricted" || terminal.commands.length > 0
}

export function isPermissionsStepValid(
  permissions: PermissionsSection
): boolean {
  const declaresSomething =
    permissions.network ||
    permissions.filesystem !== "none" ||
    permissions.terminal.access !== "none" ||
    permissions.env.length > 0
  return declaresSomething && isTerminalAccessValid(permissions.terminal)
}

type ChecklistItem = { id: string; label: string; done: boolean }

export function getChecklistItems(
  data: PublishFormData,
  nameCheckStatus: NameCheckStatus
): ChecklistItem[] {
  const { source, package: pkg, run, permissions } = data

  return [
    {
      id: "repo",
      label: "GitHub repo link provided",
      done: isGithubRepoUrlValid(source.repoUrl),
    },
    {
      id: "manifest",
      label: "Manifest imported or created",
      done: isManifestSourceReady(source),
    },
    {
      id: "name",
      label: "Package name valid and available",
      done:
        isPackageNameFormatValid(pkg.name) && nameCheckStatus === "available",
    },
    {
      id: "version",
      label: "Version in semver format",
      done: isSemverValid(pkg.version),
    },
    {
      id: "description",
      label: "Description provided",
      done: isDescriptionValid(pkg.description),
    },
    {
      id: "category",
      label: "Category selected",
      done: pkg.category.length > 0,
    },
    {
      id: "changelog",
      label: "Changelog written",
      done: pkg.changelog.trim().length > 0,
    },
    {
      id: "runtime",
      label: "Runtime declared",
      done: run.runtime.length > 0,
    },
    {
      id: "entrypoint",
      label: "Entrypoint provided",
      done: run.entrypoint.trim().length > 0,
    },
    {
      id: "permissions",
      label: "Permissions declared",
      done: isPermissionsStepValid(permissions),
    },
  ]
}
