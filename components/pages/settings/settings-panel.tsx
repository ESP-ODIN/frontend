// Réglages du compte : profil public, email, mot de passe, sessions, suppression.

"use client"

import { useState, useTransition, type FormEvent, type ReactNode } from "react"
import Link from "next/link"
import {
  Check,
  ExternalLink,
  LogOut,
  MailCheck,
  TriangleAlert,
  X,
} from "lucide-react"

import {
  changePasswordAction,
  deleteAccountAction,
  requestEmailChangeAction,
  updateProfileAction,
  type ProfileInput,
} from "@/lib/auth/account-actions"
import { logoutAction } from "@/lib/auth/actions"
import type { CurrentUser } from "@/lib/auth/current-user"
import { isGithubUrlValid } from "@/lib/profiles/github"
import { validateNewPassword } from "@/lib/auth/password"
import { cn } from "@/lib/utils"
import { ROUTES, userHref } from "@/lib/navigation/routes"
import { API_GAPS } from "@/lib/api/gaps"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PasswordStrength } from "@/components/shared/forms/password-strength"
import { UserAvatar } from "@/components/shared/social/user-avatar"
import { DevMark, type DevMarkKind } from "@/components/dev/dev-mark"

type SettingsPanelProps = {
  user: CurrentUser
}

const BIO_MAX = 280
const DISPLAY_NAME_MAX = 100

function Card({
  id,
  title,
  description,
  mark,
  tone = "default",
  children,
}: {
  id?: string
  title: string
  description: string
  mark?: { kind: DevMarkKind; note: string }
  tone?: "default" | "danger"
  children: ReactNode
}) {
  return (
    <section
      id={id}
      className={cn(
        "grid scroll-mt-24 gap-5 rounded-2xl border bg-background-100 p-5 sm:p-6 lg:grid-cols-[16rem_1fr] lg:gap-10",
        tone === "danger" ? "border-destructive/30" : "border-muted/40"
      )}
    >
      <div className="flex flex-col gap-1">
        <h2
          className={cn(
            "flex items-center gap-2 font-semibold",
            tone === "danger" ? "text-destructive" : "text-foreground"
          )}
        >
          {title} {mark && <DevMark kind={mark.kind} note={mark.note} />}
        </h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string
  label: string
  hint?: ReactNode
  error?: string | null
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      ) : (
        hint && <div className="text-xs text-muted-foreground">{hint}</div>
      )}
    </div>
  )
}

function Feedback({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p
      role="status"
      className="flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-400"
    >
      <Check aria-hidden className="size-4" /> {message}
    </p>
  )
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-xl bg-amber-400/10 px-3 py-2.5 text-sm text-amber-800 dark:text-amber-300">
      <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

const textareaClass =
  "min-h-24 w-full rounded-2xl border border-input bg-input/30 px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-60"

type ProfileValues = Required<ProfileInput>

function initialValues(user: CurrentUser): ProfileValues {
  return {
    displayName: user.displayName ?? "",
    bio: user.bio ?? "",
    githubUrl: user.githubUrl ?? "",
    avatarUrl: user.avatarUrl ?? "",
  }
}

function ReadOnlyIdentity({ user }: { user: CurrentUser }) {
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ")
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-dashed border-muted/40 px-4 py-3 text-sm">
      <span className="flex flex-col">
        <span className="text-xs text-muted-foreground">Username</span>
        <span className="font-mono text-foreground">
          {user.username ? `@${user.username}` : "—"}
        </span>
      </span>
      <span className="flex flex-col">
        <span className="text-xs text-muted-foreground">Name</span>
        <span className="text-foreground">{name || "—"}</span>
      </span>
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        Set at sign-up, can&apos;t be changed.
        <DevMark kind="missing" note={API_GAPS.account.identity} />
      </span>
    </div>
  )
}

function ProfileForm({ user }: { user: CurrentUser }) {
  const [saved, setSaved] = useState<ProfileValues>(() => initialValues(user))
  const [values, setValues] = useState<ProfileValues>(saved)
  const [errors, setErrors] = useState<
    Partial<Record<keyof ProfileValues, string>>
  >({})
  const [feedback, setFeedback] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const editable = user.profileStatus === "ok"

  function update(field: keyof ProfileValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setFeedback(null)
    setFormError(null)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const next: typeof errors = {}
    if (values.displayName.trim().length > DISPLAY_NAME_MAX)
      next.displayName = `Use ${DISPLAY_NAME_MAX} characters at most.`
    if (values.bio.length > BIO_MAX)
      next.bio = `Keep it under ${BIO_MAX} characters.`
    if (!isGithubUrlValid(values.githubUrl.trim()))
      next.githubUrl = "Use a GitHub link, like https://github.com/username."
    setErrors(next)
    if (Object.keys(next).length > 0) return

    const changed = Object.fromEntries(
      (Object.keys(values) as (keyof ProfileValues)[])
        .filter((key) => values[key].trim() !== saved[key].trim())
        .map((key) => [key, values[key]])
    ) as ProfileInput

    setSaving(true)
    const result = await updateProfileAction(changed)
    setSaving(false)
    if (!result.ok) {
      if (result.field) setErrors({ [result.field]: result.error })
      else setFormError(result.error)
      return
    }
    const clean = {
      displayName: values.displayName.trim(),
      bio: values.bio.trim(),
      githubUrl: values.githubUrl.trim().replace(/\/+$/, ""),
      avatarUrl: values.avatarUrl.trim(),
    }
    setSaved(clean)
    setValues(clean)
    setFeedback("Profile saved.")
  }

  const dirty = JSON.stringify(values) !== JSON.stringify(saved)
  const previewLabel =
    values.displayName.trim() ||
    (user.username ? `@${user.username}` : (user.email ?? "?"))

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {user.profileStatus === "missing" && (
        <Notice>
          Your community profile doesn&apos;t exist yet, so it can&apos;t be
          edited: the social service doesn&apos;t create one when you sign up.{" "}
          <DevMark kind="missing" note={API_GAPS.account.profileMissing} />
        </Notice>
      )}
      {user.profileStatus === "unavailable" && (
        <Notice>
          The community service is unreachable right now, your profile
          can&apos;t be edited.
        </Notice>
      )}
      <ReadOnlyIdentity user={user} />
      <div className="flex items-start gap-4">
        <UserAvatar
          seed={user.id}
          label={previewLabel}
          imageUrl={
            values.avatarUrl.trim().startsWith("https://")
              ? values.avatarUrl.trim()
              : undefined
          }
          size="xl"
        />
        <div className="grid flex-1 gap-4">
          <Field
            id="settings-display-name"
            label="Display name"
            error={errors.displayName}
            hint="Shown instead of your username on posts and agents."
          >
            <Input
              id="settings-display-name"
              autoComplete="name"
              value={values.displayName}
              disabled={!editable}
              maxLength={DISPLAY_NAME_MAX + 10}
              aria-invalid={!!errors.displayName}
              onChange={(e) => update("displayName", e.target.value)}
            />
          </Field>
          <Field
            id="settings-avatar"
            label="Profile picture"
            error={errors.avatarUrl}
            hint="An https:// link to an image."
          >
            <Input
              id="settings-avatar"
              type="url"
              inputMode="url"
              placeholder="https://…"
              value={values.avatarUrl}
              disabled={!editable}
              aria-invalid={!!errors.avatarUrl}
              onChange={(e) => update("avatarUrl", e.target.value)}
            />
          </Field>
        </div>
      </div>
      <Field
        id="settings-bio"
        label="Bio"
        error={errors.bio}
        hint={`${values.bio.length} / ${BIO_MAX}`}
      >
        <textarea
          id="settings-bio"
          value={values.bio}
          maxLength={BIO_MAX + 20}
          disabled={!editable}
          onChange={(e) => update("bio", e.target.value)}
          placeholder="What kind of agents do you build?"
          className={textareaClass}
        />
      </Field>
      <Field
        id="settings-github"
        label="GitHub"
        error={errors.githubUrl}
        hint="Shown on your profile."
      >
        <Input
          id="settings-github"
          type="url"
          inputMode="url"
          placeholder="https://github.com/username"
          value={values.githubUrl}
          disabled={!editable}
          aria-invalid={!!errors.githubUrl}
          onChange={(e) => update("githubUrl", e.target.value)}
        />
      </Field>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={userHref(user.id)}
          className="flex items-center gap-1.5 text-sm text-primary hover:underline"
        >
          View your public profile{" "}
          <ExternalLink aria-hidden className="size-3.5" />
        </Link>
        <div className="flex items-center gap-3">
          {formError && <p className="text-sm text-destructive">{formError}</p>}
          <Feedback message={feedback} />
          <Button type="submit" disabled={!editable || !dirty || saving}>
            {saving ? "Saving…" : "Save profile"}
          </Button>
        </div>
      </div>
    </form>
  )
}

function EmailForm({ email }: { email: string | null }) {
  const [newEmail, setNewEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  )
  const [formError, setFormError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const target = newEmail.trim()
    const found: typeof errors = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target))
      found.email = "Enter a valid email address."
    else if (email && target.toLowerCase() === email.toLowerCase())
      found.email = "This is already your email."
    if (!password) found.password = "Enter your password."
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length > 0) return

    setSending(true)
    const result = await requestEmailChangeAction(target, password)
    setSending(false)
    if (!result.ok) {
      if (result.field) setErrors({ [result.field]: result.error })
      else setFormError(result.error)
      return
    }
    setSentTo(target)
    setNewEmail("")
    setPassword("")
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Field id="settings-email" label="Current email">
        <Input
          id="settings-email"
          type="email"
          value={email ?? ""}
          readOnly
          disabled
        />
      </Field>
      {sentTo ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl bg-emerald-500/10 px-3 py-2.5 text-sm text-emerald-800 dark:text-emerald-300"
        >
          <MailCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            We sent a confirmation link to <strong>{sentTo}</strong>. Your email
            changes once you open it, then you sign in again with the new
            address.
          </span>
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="settings-new-email" label="New email" error={errors.email}>
            <Input
              id="settings-new-email"
              type="email"
              autoComplete="email"
              value={newEmail}
              aria-invalid={!!errors.email}
              onChange={(e) => {
                setNewEmail(e.target.value)
                setErrors((current) => ({ ...current, email: undefined }))
              }}
            />
          </Field>
          <Field
            id="settings-email-password"
            label="Password"
            error={errors.password}
          >
            <Input
              id="settings-email-password"
              type="password"
              autoComplete="current-password"
              value={password}
              aria-invalid={!!errors.password}
              onChange={(e) => {
                setPassword(e.target.value)
                setErrors((current) => ({ ...current, password: undefined }))
              }}
            />
          </Field>
        </div>
      )}
      <div className="flex items-center justify-end gap-3">
        {formError && <p className="text-sm text-destructive">{formError}</p>}
        {sentTo ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => setSentTo(null)}
          >
            Use another address
          </Button>
        ) : (
          <Button type="submit" disabled={!newEmail || !password || sending}>
            {sending ? "Sending…" : "Send confirmation link"}
          </Button>
        )}
      </div>
    </form>
  )
}

function PasswordForm() {
  const [current, setCurrent] = useState("")
  const [next, setNext] = useState("")
  const [confirm, setConfirm] = useState("")
  const [errors, setErrors] = useState<{
    current?: string
    next?: string
    confirm?: string
  }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const found: typeof errors = {}
    if (!current) found.current = "Enter your current password."
    const rule = validateNewPassword(next)
    if (rule) found.next = rule
    else if (next === current)
      found.next = "Pick a password different from the current one."
    if (confirm !== next) found.confirm = "Passwords don't match."
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length > 0) return

    setSaving(true)
    const result = await changePasswordAction(current, next)
    setSaving(false)
    if (!result.ok) {
      if (result.field) setErrors({ [result.field]: result.error })
      else setFormError(result.error)
      return
    }
    setCurrent("")
    setNext("")
    setConfirm("")
    setFeedback("Password updated. Your other devices were signed out.")
  }

  const reset = () => setFeedback(null)

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Field
        id="settings-current-password"
        label="Current password"
        error={errors.current}
      >
        <Input
          id="settings-current-password"
          type="password"
          autoComplete="current-password"
          value={current}
          aria-invalid={!!errors.current}
          onChange={(e) => {
            setCurrent(e.target.value)
            reset()
          }}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id="settings-new-password"
          label="New password"
          error={errors.next}
        >
          <Input
            id="settings-new-password"
            type="password"
            autoComplete="new-password"
            value={next}
            aria-invalid={!!errors.next}
            onChange={(e) => {
              setNext(e.target.value)
              reset()
            }}
          />
        </Field>
        <Field
          id="settings-confirm-password"
          label="Confirm new password"
          error={errors.confirm}
        >
          <Input
            id="settings-confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirm}
            aria-invalid={!!errors.confirm}
            onChange={(e) => {
              setConfirm(e.target.value)
              reset()
            }}
          />
        </Field>
      </div>
      {next && <PasswordStrength value={next} />}
      <div className="flex items-center justify-end gap-3">
        {formError && <p className="text-sm text-destructive">{formError}</p>}
        <Feedback message={feedback} />
        <Button
          type="submit"
          disabled={!current || !next || !confirm || saving}
        >
          {saving ? "Updating…" : "Update password"}
        </Button>
      </div>
    </form>
  )
}

function SessionsForm() {
  const [pending, startTransition] = useTransition()
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">
        Signs you out here and on every other browser or device.
      </p>
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={() => startTransition(() => logoutAction(true))}
      >
        <LogOut /> {pending ? "Signing out…" : "Sign out everywhere"}
      </Button>
    </div>
  )
}

function DeleteAccountForm({ email }: { email: string | null }) {
  const [typed, setTyped] = useState("")
  const [password, setPassword] = useState("")
  const [deleteAgents, setDeleteAgents] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const expected = email ?? "delete my account"
  const matches = typed.trim().toLowerCase() === expected.toLowerCase()

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!matches || !password) return
    setDeleting(true)
    setError(null)
    setPasswordError(null)
    const result = await deleteAccountAction(password, deleteAgents)
    if (result.ok) {
      window.location.assign(ROUTES.home)
      return
    }
    setDeleting(false)
    if (result.field === "password") setPasswordError(result.error)
    else setError(result.error)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <TriangleAlert
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-destructive"
        />
        Your account and your community data (profile, posts, comments, likes
        and bookmarks) are deleted for good.
      </p>
      <label className="flex items-start gap-2.5 text-sm text-foreground">
        <input
          type="checkbox"
          checked={deleteAgents}
          onChange={(e) => setDeleteAgents(e.target.checked)}
          className="mt-0.5 size-4 accent-destructive"
        />
        <span>
          Also delete the agents I published.
          <span className="block text-xs text-muted-foreground">
            Unchecked, they stay on the marketplace.
          </span>
        </span>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id="settings-delete-confirm"
          label={`Type ${email ? "your email" : "“delete my account”"} to confirm`}
          hint={<span className="font-mono">{expected}</span>}
        >
          <Input
            id="settings-delete-confirm"
            value={typed}
            autoComplete="off"
            onChange={(e) => setTyped(e.target.value)}
          />
        </Field>
        <Field
          id="settings-delete-password"
          label="Password"
          error={passwordError}
        >
          <Input
            id="settings-delete-password"
            type="password"
            autoComplete="current-password"
            value={password}
            aria-invalid={!!passwordError}
            onChange={(e) => {
              setPassword(e.target.value)
              setPasswordError(null)
            }}
          />
        </Field>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex justify-end">
        <Button
          type="submit"
          variant="destructive"
          disabled={!matches || !password || deleting}
        >
          <X /> {deleting ? "Deleting…" : "Delete my account"}
        </Button>
      </div>
    </form>
  )
}

export function SettingsPanel({ user }: SettingsPanelProps) {
  const email = user.email ?? null
  return (
    <div className="flex flex-col gap-6">
      <Card
        id="profile"
        title="Public profile"
        description="Your display name, picture, bio and GitHub, shown on your profile, your posts and your agents."
      >
        <ProfileForm user={user} />
      </Card>
      <Card
        id="email"
        title="Email"
        description="Used to sign in and to receive review results. A new address must be confirmed from its inbox."
      >
        <EmailForm email={email} />
      </Card>
      <Card
        id="password"
        title="Password"
        description="Use at least 8 characters, with upper and lowercase letters, a number and a symbol."
      >
        <PasswordForm />
      </Card>
      <Card
        id="sessions"
        title="Sessions"
        description="Lost a device or used a shared computer?"
      >
        <SessionsForm />
      </Card>
      <Card
        id="delete"
        title="Delete account"
        description="This can't be undone."
        mark={{ kind: "missing", note: API_GAPS.account.delete }}
        tone="danger"
      >
        <DeleteAccountForm email={email} />
      </Card>
    </div>
  )
}
