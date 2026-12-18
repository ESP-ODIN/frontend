// Page de confirmation d'une nouvelle adresse email (lien envoyé par l'API auth).

import type { Metadata } from "next"

import { ConfirmEmailCard } from "@/components/pages/auth/confirm-email/confirm-email-card"

export const metadata: Metadata = {
  title: "Confirm your email — Odin",
  description: "Confirm the new email address of your Odin account.",
}

type PageProps = {
  searchParams: Promise<{ token?: string }>
}

export default async function Page({ searchParams }: PageProps) {
  const { token } = await searchParams

  return (
    <div className="flex min-h-[70vh] items-center justify-center py-12">
      <ConfirmEmailCard token={token} />
    </div>
  )
}
