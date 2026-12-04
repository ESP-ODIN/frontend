// Formulaire de complétion du profil après une première connexion Google / GitHub.

"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { completeProfileAction } from "@/lib/auth/actions"
import {
  todayIsoDate,
  validateBirthDate,
  validateUsername,
} from "@/lib/auth/profile-validation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type CompleteProfileFormProps = {
  suggestedUsername: string
  next: string
}

export function CompleteProfileForm({
  suggestedUsername,
  next,
}: CompleteProfileFormProps) {
  const router = useRouter()
  const [username, setUsername] = useState(suggestedUsername)
  const [birthDate, setBirthDate] = useState("")
  const [errors, setErrors] = useState<{
    username?: string
    birthDate?: string
  }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = {
      username: validateUsername(username) ?? undefined,
      birthDate: validateBirthDate(birthDate) ?? undefined,
    }
    setErrors(nextErrors)
    setFormError(null)
    if (nextErrors.username || nextErrors.birthDate) return

    setSaving(true)
    const result = await completeProfileAction({
      username,
      date_of_birth: birthDate,
    })
    setSaving(false)
    if (result.ok) {
      router.replace(next)
      return
    }
    if (result.field === "username") setErrors({ username: result.error })
    else setFormError(result.error)
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label
          htmlFor="complete-username"
          className="text-sm font-medium text-foreground"
        >
          Username
        </label>
        <Input
          id="complete-username"
          autoComplete="username"
          value={username}
          aria-invalid={!!errors.username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="jabruzzi"
        />
        <p
          className={
            errors.username
              ? "text-sm text-destructive"
              : "text-sm text-muted-foreground"
          }
        >
          {errors.username ?? "This is how other creators will see you."}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="complete-birth-date"
          className="text-sm font-medium text-foreground"
        >
          Birth date
        </label>
        <Input
          id="complete-birth-date"
          type="date"
          autoComplete="bday"
          max={todayIsoDate()}
          value={birthDate}
          aria-invalid={!!errors.birthDate}
          onChange={(event) => setBirthDate(event.target.value)}
        />
        {errors.birthDate && (
          <p className="text-sm text-destructive">{errors.birthDate}</p>
        )}
      </div>

      {formError && (
        <p
          role="alert"
          className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {formError}
        </p>
      )}

      <Button type="submit" disabled={saving} className="rounded-lg">
        {saving && <Loader2 className="animate-spin" />}
        Continue
      </Button>
    </form>
  )
}
