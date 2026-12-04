// Formulaire de nouveau mot de passe.

"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"

import { resetPasswordAction } from "@/lib/auth/actions"
import { PASSWORD_MAX_LENGTH, validateNewPassword } from "@/lib/auth/password"
import { ROUTES } from "@/lib/navigation/routes"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PasswordStrength } from "@/components/shared/forms/password-strength"

type ResetPasswordFormProps = {
  token?: string
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDone, setIsDone] = useState(false)

  if (!token) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <p className="text-sm text-muted-foreground">
          This reset link is invalid or incomplete. Please request a new one.
        </p>
        <Button
          render={<Link href={ROUTES.forgotPassword} />}
          className="rounded-lg"
        >
          Request a new link
        </Button>
      </div>
    )
  }

  if (isDone) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <p className="text-sm text-muted-foreground">
          Your password has been reset. You can now log in with your new
          password.
        </p>
        <Button
          render={<Link href={ROUTES.login} />}
          className="fx-shine rounded-lg"
        >
          Go to login
        </Button>
      </div>
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const ruleError = validateNewPassword(password)
    if (ruleError) {
      setError(ruleError)
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }

    setIsSubmitting(true)
    const result = await resetPasswordAction({ token: token!, password })
    setIsSubmitting(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    setIsDone(true)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="password"
          className="text-sm font-medium text-foreground"
        >
          New password
        </label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={PASSWORD_MAX_LENGTH}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="••••••••"
        />
        <PasswordStrength value={password} />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="confirm-password"
          className="text-sm font-medium text-foreground"
        >
          Confirm password
        </label>
        <Input
          id="confirm-password"
          name="confirm-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={PASSWORD_MAX_LENGTH}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          placeholder="••••••••"
        />
      </div>

      {error && (
        <p className="text-sm text-destructive">
          {error}{" "}
          {error.includes("reset link") && (
            <Link
              href={ROUTES.forgotPassword}
              className="font-medium underline"
            >
              Request a new link
            </Link>
          )}
        </p>
      )}

      <Button
        type="submit"
        className="fx-shine mt-2 rounded-lg"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Resetting..." : "Reset password"}
      </Button>
    </form>
  )
}
