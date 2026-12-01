// Menu du compte dans la navbar.

"use client"

import { useEffect, useState, useTransition, type ComponentProps } from "react"
import Link from "next/link"
import { Menu } from "@base-ui/react/menu"
import { useTheme } from "next-themes"
import {
  ArrowRight,
  Bell,
  LogOut,
  Monitor,
  Moon,
  Settings,
  Sun,
  User,
} from "lucide-react"

import { logoutAction } from "@/lib/auth/actions"
import { cn } from "@/lib/utils"
import type { AccountDisplay } from "@/lib/auth/current-user"
import { ACCOUNT_ROUTES, ROUTES } from "@/lib/navigation/routes"
import { API_GAPS } from "@/lib/api/gaps"

import { DevMark } from "@/components/dev/dev-mark"

type ProfileMenuProps = {
  isLoggedIn: boolean
  loginHref: string
  account?: AccountDisplay | null
}

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const

const rowClass =
  "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-foreground/85 outline-none select-none transition-colors data-highlighted:bg-muted/10 data-highlighted:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"

function initials(title: string) {
  const words = title
    .replace(/^@/, "")
    .split(/[\s@._-]+/)
    .filter(Boolean)
  const letters = title.includes(" ") ? words.slice(0, 2) : words.slice(0, 1)
  return (
    letters
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "?"
  )
}

function Avatar({
  account,
  className,
}: {
  account?: AccountDisplay | null
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary to-orange-400 font-semibold text-primary-foreground",
        className
      )}
    >
      {account ? initials(account.title) : <User className="size-4" />}
    </span>
  )
}

function LinkRow({
  href,
  className,
  ...props
}: ComponentProps<typeof Menu.LinkItem> & { href: string }) {
  return (
    <Menu.LinkItem
      closeOnClick
      render={<Link href={href} />}
      className={cn(rowClass, className)}
      {...props}
    />
  )
}

function Separator() {
  return <Menu.Separator className="mx-1 my-1.5 h-px bg-muted/30" />
}

function ThemeRow() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <div className="flex items-center justify-between gap-3 px-2.5 py-1">
      <span className="text-sm text-foreground/85">Theme</span>
      <Menu.RadioGroup
        value={mounted ? (theme ?? "system") : null}
        onValueChange={(value: string) => setTheme(value)}
        aria-label="Theme"
        className="flex items-center gap-0.5 rounded-full border border-muted/30 p-0.5"
      >
        {THEMES.map((option) => (
          <Menu.RadioItem
            key={option.value}
            value={option.value}
            closeOnClick={false}
            aria-label={option.label}
            title={option.label}
            className="flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none data-highlighted:not-data-checked:bg-muted/15 data-highlighted:not-data-checked:text-foreground data-checked:bg-primary data-checked:text-primary-foreground"
          >
            <option.icon className="size-3.5" />
          </Menu.RadioItem>
        ))}
      </Menu.RadioGroup>
    </div>
  )
}

export function ProfileMenu({
  isLoggedIn,
  loginHref,
  account,
}: ProfileMenuProps) {
  const [isPending, startTransition] = useTransition()

  function handleLogout() {
    startTransition(() => logoutAction())
  }

  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label="Account"
        className={cn(
          "relative flex size-8 shrink-0 items-center justify-center rounded-full text-xs transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          isLoggedIn
            ? "shadow-md shadow-primary/25 hover:brightness-110 data-popup-open:ring-2 data-popup-open:ring-primary/40"
            : "border border-muted/50 text-muted-foreground hover:bg-muted/10 hover:text-foreground data-popup-open:bg-muted/10 data-popup-open:text-foreground"
        )}
      >
        {isLoggedIn ? (
          <Avatar account={account} className="size-8" />
        ) : (
          <User className="size-4" />
        )}
        {isLoggedIn && (
          <span
            aria-hidden
            className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-background bg-emerald-500"
          />
        )}
      </Menu.Trigger>

      <Menu.Portal>
        <Menu.Positioner
          side="bottom"
          align="end"
          sideOffset={14}
          collisionPadding={12}
          className="z-50 outline-none"
        >
          <Menu.Popup className="w-72 origin-(--transform-origin) overflow-hidden rounded-2xl border border-muted/40 bg-popover/95 p-1.5 text-popover-foreground shadow-2xl shadow-black/20 backdrop-blur-xl outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-open:slide-in-from-top-1 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
            {isLoggedIn ? (
              <>
                <Menu.LinkItem
                  closeOnClick
                  render={<Link href={ACCOUNT_ROUTES.profile} />}
                  className="group/header relative flex items-center gap-3 overflow-hidden rounded-xl border border-muted/25 bg-linear-to-br from-primary/12 via-transparent to-transparent p-3 transition-colors outline-none data-highlighted:border-primary/30 data-highlighted:from-primary/18"
                >
                  <Avatar
                    account={account}
                    className="size-11 text-sm shadow-md shadow-primary/25"
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                      <span className="truncate">
                        {account?.title ?? "My account"}
                      </span>
                      {!account?.complete && (
                        <DevMark
                          kind="missing"
                          note={API_GAPS.account.identity}
                        />
                      )}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground group-data-highlighted/header:text-primary">
                      {account?.handle && (
                        <span className="truncate font-mono">
                          {account.handle} ·
                        </span>
                      )}
                      <span className="shrink-0">View profile</span>
                      <ArrowRight className="size-3 shrink-0 transition-transform group-data-highlighted/header:translate-x-0.5" />
                    </span>
                  </span>
                </Menu.LinkItem>

                <div className="mt-1.5">
                  <LinkRow href={ACCOUNT_ROUTES.notifications}>
                    <Bell /> Notifications
                  </LinkRow>
                  <LinkRow href={ACCOUNT_ROUTES.settings}>
                    <Settings /> Settings
                  </LinkRow>
                  <ThemeRow />
                </div>

                <Separator />

                <Menu.Item
                  disabled={isPending}
                  onClick={handleLogout}
                  className={cn(
                    rowClass,
                    "data-highlighted:bg-destructive/10 data-highlighted:text-destructive data-highlighted:[&_svg]:text-destructive"
                  )}
                >
                  <LogOut /> {isPending ? "Logging out..." : "Log out"}
                </Menu.Item>
              </>
            ) : (
              <>
                <div className="flex flex-col gap-3 rounded-xl border border-muted/25 bg-linear-to-br from-primary/12 via-transparent to-transparent p-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Welcome to Odin
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Sign in to publish agents and join the community.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Menu.LinkItem
                      closeOnClick
                      render={<Link href={loginHref} />}
                      className="flex h-8 items-center justify-center rounded-lg border border-muted/40 text-sm font-medium text-foreground transition-colors outline-none data-highlighted:bg-muted/10"
                    >
                      Log in
                    </Menu.LinkItem>
                    <Menu.LinkItem
                      closeOnClick
                      render={<Link href={ROUTES.register} />}
                      className="flex h-8 items-center justify-center rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-colors outline-none data-highlighted:bg-primary/85"
                    >
                      Sign up
                    </Menu.LinkItem>
                  </div>
                </div>

                <div className="mt-1.5">
                  <ThemeRow />
                </div>
              </>
            )}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
