// Bio ou lien GitHub, modifiable directement sur mon profil.

"use client"

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react"
import { Check, Pencil, Plus, X } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  getProfileValues,
  updateProfile,
} from "@/lib/api/auth/account-settings"
import {
  githubLabel,
  isGithubUrlValid,
  normalizeGithubUrl,
} from "@/lib/profiles/github"
import { API_GAPS } from "@/lib/api/gaps"

import { DevMark } from "@/components/dev/dev-mark"
import { GithubIcon } from "@/components/shared/display/brand-icons"

const BIO_MAX = 280

type Field = "bio" | "githubUrl"

type InlineProfileFieldProps = {
  field: Field
  value?: string
  isMe: boolean
  className?: string
}

const COPY: Record<Field, { add: string; label: string; placeholder: string }> =
  {
    bio: {
      add: "Add a bio",
      label: "Bio",
      placeholder: "What kind of agents do you build?",
    },
    githubUrl: {
      add: "Add GitHub",
      label: "GitHub",
      placeholder: "github.com/username",
    },
  }

function validate(field: Field, value: string): string | null {
  if (field === "bio")
    return value.length > BIO_MAX ? `${BIO_MAX} characters max.` : null
  return isGithubUrlValid(value) ? null : "Enter a GitHub username or link."
}

function Display({ field, value }: { field: Field; value: string }) {
  if (field === "bio")
    return (
      <p className="text-sm whitespace-pre-line text-foreground/80">{value}</p>
    )
  return (
    <a
      href={value}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded-full border border-muted/40 px-2.5 py-1 text-xs font-medium text-foreground/85 transition-colors hover:border-primary/40 hover:text-primary"
    >
      <GithubIcon className="size-3.5" />
      {githubLabel(value)}
    </a>
  )
}

export function InlineProfileField({
  field,
  value: apiValue,
  isMe,
  className,
}: InlineProfileFieldProps) {
  const [localValue, setLocalValue] = useState<string | undefined>()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const inputRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null)

  useEffect(() => {
    if (apiValue || !isMe) return
    getProfileValues().then((values) =>
      setLocalValue(values[field] || undefined)
    )
  }, [apiValue, isMe, field])

  useEffect(() => {
    if (editing) inputRef.current?.focus()
  }, [editing])

  const value = apiValue ?? localValue
  const copy = COPY[field]

  function startEditing() {
    setDraft(
      field === "githubUrl"
        ? (value ?? "").replace(/^https:\/\//, "")
        : (value ?? "")
    )
    setError(null)
    setEditing(true)
  }

  async function save(event?: FormEvent) {
    event?.preventDefault()
    const next =
      field === "githubUrl" ? normalizeGithubUrl(draft) : draft.trim()
    const problem = validate(field, next)
    if (problem) return setError(problem)
    setSaving(true)
    const current = await getProfileValues()
    const result = await updateProfile({ ...current, [field]: next })
    setSaving(false)
    if (!result.ok) return setError(result.error)
    setLocalValue(next || undefined)
    setEditing(false)
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") setEditing(false)
    if (
      event.key === "Enter" &&
      (field === "githubUrl" || event.metaKey || event.ctrlKey)
    )
      save(event)
  }

  if (editing) {
    const inputClass =
      "w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
    return (
      <form
        onSubmit={save}
        className={cn("flex w-full max-w-md flex-col gap-1.5", className)}
      >
        <div
          className={cn(
            "flex gap-1.5",
            field === "bio" ? "flex-col" : "items-center"
          )}
        >
          {field === "bio" ? (
            <textarea
              ref={inputRef}
              aria-label={copy.label}
              value={draft}
              rows={3}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={copy.placeholder}
              className={cn(inputClass, "resize-none")}
            />
          ) : (
            <input
              ref={inputRef}
              aria-label={copy.label}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={copy.placeholder}
              className={cn(inputClass, "h-8")}
            />
          )}
          <div className="flex shrink-0 items-center justify-end gap-1">
            {field === "bio" && (
              <span className="mr-auto font-mono text-[11px] text-muted-foreground tabular-nums">
                {draft.length} / {BIO_MAX}
              </span>
            )}
            <button
              type="button"
              onClick={() => setEditing(false)}
              aria-label="Cancel"
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/10 hover:text-foreground"
            >
              <X className="size-4" />
            </button>
            <button
              type="submit"
              disabled={saving}
              aria-label="Save"
              className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground hover:bg-primary/85 disabled:opacity-50"
            >
              <Check className="size-4" />
            </button>
          </div>
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
      </form>
    )
  }

  if (value) {
    return (
      <div
        className={cn("group/field inline-flex items-start gap-1.5", className)}
      >
        <Display field={field} value={value} />
        {isMe && !apiValue && (
          <DevMark
            kind="mock"
            note={
              field === "githubUrl"
                ? API_GAPS.account.github
                : API_GAPS.account.profile
            }
          />
        )}
        {isMe && (
          <button
            type="button"
            onClick={startEditing}
            aria-label={`Edit ${copy.label.toLowerCase()}`}
            className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity group-hover/field:opacity-100 hover:text-foreground focus-visible:opacity-100"
          >
            <Pencil className="size-3.5" />
          </button>
        )}
      </div>
    )
  }

  if (!isMe) return null

  return (
    <button
      type="button"
      onClick={startEditing}
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full border border-dashed border-muted/60 px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary",
        className
      )}
    >
      {field === "githubUrl" ? (
        <GithubIcon className="size-3.5" />
      ) : (
        <Plus className="size-3.5" />
      )}
      {copy.add}
    </button>
  )
}
