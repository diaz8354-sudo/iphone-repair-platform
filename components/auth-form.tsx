"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { EmeLogo } from "@/components/eme-logo"
import { toast } from "sonner"
import { Wrench, User } from "lucide-react"
import { cn } from "@/lib/utils"

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [role, setRole] = useState<"client" | "technician">("client")

  const isSignUp = mode === "sign-up"

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = String(formData.get("email"))
    const password = String(formData.get("password"))

    try {
      if (isSignUp) {
        const name = String(formData.get("name"))
        const phone = String(formData.get("phone") ?? "")
        const { error } = await authClient.signUp.email({
          email,
          password,
          name,
          // additional fields configured in lib/auth.ts
          // @ts-expect-error better-auth additional fields
          role,
          phone,
        })
        if (error) throw new Error(error.message)
      } else {
        const { error } = await authClient.signIn.email({ email, password })
        if (error) throw new Error(error.message)
      }
      router.push("/dashboard")
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Ocurrió un error")
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center">
        <Link href="/" className="inline-block">
          <EmeLogo className="text-3xl" />
        </Link>
        <h1 className="mt-6 text-2xl font-bold text-balance">
          {isSignUp ? "Creá tu cuenta" : "Iniciá sesión"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground text-pretty">
          {isSignUp
            ? "Gestioná la reparación de tu iPhone desde un solo lugar."
            : "Bienvenido de nuevo a EME FIX."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {isSignUp && (
          <>
            <div className="flex flex-col gap-2">
              <Label>¿Cómo vas a usar EME FIX?</Label>
              <div className="grid grid-cols-2 gap-3">
                <RoleCard
                  active={role === "client"}
                  onClick={() => setRole("client")}
                  icon={<User className="h-5 w-5" />}
                  title="Cliente"
                  subtitle="Solicito reparaciones"
                />
                <RoleCard
                  active={role === "technician"}
                  onClick={() => setRole("technician")}
                  icon={<Wrench className="h-5 w-5" />}
                  title="Técnico"
                  subtitle="Gestiono pedidos"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Nombre completo</Label>
              <Input id="name" name="name" required placeholder="Juan Pérez" />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="phone">Teléfono {role === "technician" && "(opcional)"}</Label>
              <Input id="phone" name="phone" type="tel" placeholder="+54 9 11 1234 5678" />
            </div>
          </>
        )}

        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required placeholder="tu@email.com" />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            placeholder="Mínimo 8 caracteres"
          />
        </div>

        <Button type="submit" disabled={loading} className="mt-2 w-full font-semibold">
          {loading ? "Procesando..." : isSignUp ? "Crear cuenta" : "Ingresar"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {isSignUp ? "¿Ya tenés cuenta?" : "¿No tenés cuenta?"}{" "}
        <Link
          href={isSignUp ? "/sign-in" : "/sign-up"}
          className="font-semibold text-primary hover:underline"
        >
          {isSignUp ? "Iniciá sesión" : "Registrate"}
        </Link>
      </p>
    </div>
  )
}

function RoleCard({
  active,
  onClick,
  icon,
  title,
  subtitle,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  title: string
  subtitle: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors",
        active
          ? "border-primary bg-primary/10 text-foreground"
          : "border-border bg-card text-muted-foreground hover:border-primary/40",
      )}
    >
      <span className={cn(active ? "text-primary" : "text-muted-foreground")}>{icon}</span>
      <span className="text-sm font-semibold text-foreground">{title}</span>
      <span className="text-xs">{subtitle}</span>
    </button>
  )
}
