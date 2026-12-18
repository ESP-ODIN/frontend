// Bouton de confirmation : le changement n'est appliqué qu'au clic, pas à l'ouverture du lien.

"use client"

import { useState } from "react"
import Link from "next/link"

import { confirmEmailAction } from "@/lib/auth/account-actions"
import { ACCOUNT_ROUTES, ROUTES, loginHref } from "@/lib/navigation/routes"

import { Button } from "@/components/ui/button"

type ConfirmEmailFormProps = {
  token?: string
}

export function ConfirmEmailForm({ token }: ConfirmEmailFormProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle")
  const [error, setError] = useState<string | null>(null)

  if (!token) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <p className="text-sm text-muted-foreground">
          This confirmation link is invalid or incomplete. Ask for a new one
          from your settings.
        </p>
        <Button
          render={<Link href={ACCOUNT_ROUTES.settings} />}
          className="rounded-lg"
        >
          Go to settings
        </Button>
      </div>
    )
  }

  if (status === "done") {
    return (
      <div className="flex flex-col gap-4 text-center">
        <p className="text-sm text-muted-foreground">
          Your email has been changed. Sign in with your new address.
        </p>
        <Button
          render={<Link href={loginHref(ACCOUNT_ROUTES.settings)} />}
          className="fx-shine rounded-lg"
        >
          Go to login
        </Button>
      </div>
    )
  }

  async function confirm() {
    setStatus("loading")
    setError(null)
    const result = await confirmEmailAction(token!)
    if (result.ok) {
      setStatus("done")
      return
    }
    setStatus("idle")
    setError(result.error)
  }

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <p role="alert" className="text-center text-sm text-destructive">
          {error}
        </p>
      )}
      <Button
        type="button"
        onClick={confirm}
        disabled={status === "loading"}
        className="fx-shine rounded-lg"
      >
        {status === "loading" ? "Confirming…" : "Confirm my new email"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        <Link
          href={ROUTES.home}
          className="font-medium text-primary hover:underline"
        >
          Back to Odin
        </Link>
      </p>
    </div>
  )
}
