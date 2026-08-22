"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"

import { EmeLogo } from "@/components/eme-logo"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { LogOut, User } from "lucide-react"

export function AppHeader({
  name,
  email,
  role,
}: {
  name: string
  email: string
  role: string
}) {
  const router = useRouter()

  async function handleSignOut() {
    await authClient.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">

        <Link
          href="/dashboard"
          className="flex items-center gap-2"
        >
          <EmeLogo className="text-lg" />

          <span className="hidden rounded-md border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground sm:inline">
            {role === "technician" ? "Panel técnico" : "Panel cliente"}
          </span>
        </Link>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
              />
            }
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-primary">
              <User className="h-4 w-4" />
            </span>

            <span className="hidden max-w-[120px] truncate sm:inline">
              {name}
            </span>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="w-56"
          >
            <div className="px-2 py-2">
              <p className="font-semibold">
                {name}
              </p>

              <p className="text-xs text-muted-foreground">
                {email}
              </p>
            </div>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={handleSignOut}
              className="cursor-pointer text-destructive focus:text-destructive"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

      </div>
    </header>
  )
}