// Règles de validation du pseudo et de la date de naissance, communes à l'inscription et à la complétion OAuth.

export const USERNAME_MIN_LENGTH = 3
export const USERNAME_MAX_LENGTH = 50

export function validateUsername(value: string): string | null {
  const length = value.trim().length
  if (!length) return "Choose a username."
  if (length < USERNAME_MIN_LENGTH || length > USERNAME_MAX_LENGTH)
    return `Use between ${USERNAME_MIN_LENGTH} and ${USERNAME_MAX_LENGTH} characters.`
  return null
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10)
}

export function validateBirthDate(value: string): string | null {
  if (!value) return "Your birth date is required."
  if (value > todayIsoDate()) return "That date is in the future."
  return null
}
