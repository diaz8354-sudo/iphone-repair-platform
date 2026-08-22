import Link from "next/link"
import Image from "next/image"
import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/session"
import { Button } from "@/components/ui/button"
import { EmeLogo } from "@/components/eme-logo"
import { Search, FileText, Wrench, ShieldCheck, Clock, Smartphone } from "lucide-react"

export default async function HomePage() {
  const user = await getSessionUser()

if (user) {
  if (user.role === "technician") {
    redirect("/tecnico")
  }

  redirect("/dashboard")
}

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:items-center md:py-24">
          <div className="flex flex-col gap-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <ShieldCheck className="h-3.5 w-3.5" />
              Reparación profesional de iPhone
            </span>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-balance md:text-5xl">
              Tu iPhone en las <span className="text-primary">mejores manos</span>
            </h1>
            <p className="max-w-md text-base leading-relaxed text-muted-foreground text-pretty">
              Solicitá tu reparación online, recibí un presupuesto claro y seguí el estado de tu
              equipo en tiempo real. Todo desde un solo lugar.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="font-semibold">
                <Link href="/sign-up">Solicitar reparación</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-transparent font-semibold">
                <Link href="/sign-in">Ya soy cliente</Link>
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-border">
              <Image
                src="/images/hero-repair.png"
                alt="Técnico reparando un iPhone sobre una alfombrilla de reparación azul"
                fill
                priority
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="border-t border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-center text-2xl font-bold tracking-tight text-balance">
            Así de fácil es trabajar con nosotros
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <StepCard
              step="1"
              icon={<Search className="h-6 w-6" />}
              title="Nos contactás"
              text="Creás tu cuenta y cargás los datos de tu iPhone y el problema que tiene."
            />
            <StepCard
              step="2"
              icon={<FileText className="h-6 w-6" />}
              title="Recibís presupuesto"
              text="Nuestro técnico revisa tu solicitud y te envía un presupuesto para aprobar."
            />
            <StepCard
              step="3"
              icon={<Wrench className="h-6 w-6" />}
              title="Reparamos tu equipo"
              text="Seguí el estado de la reparación en vivo hasta que esté listo para retirar."
            />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 sm:grid-cols-3">
          <FeatureCard
            icon={<ShieldCheck className="h-5 w-5" />}
            title="Garantía real"
            text="Trabajos con garantía y repuestos de calidad."
          />
          <FeatureCard
            icon={<Clock className="h-5 w-5" />}
            title="Seguimiento en vivo"
            text="Enterate del estado de tu equipo en cada paso."
          />
          <FeatureCard
            icon={<Smartphone className="h-5 w-5" />}
            title="Todos los modelos"
            text="Reparamos desde iPhone antiguos hasta los más nuevos."
          />
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-16 text-center">
          <EmeLogo className="text-4xl" />
          <h2 className="max-w-lg text-2xl font-bold tracking-tight text-balance">
            ¿Tu iPhone necesita una reparación?
          </h2>
          <p className="max-w-md text-muted-foreground text-pretty">
            Empezá tu solicitud ahora y dejá tu equipo en manos de expertos.
          </p>
          <Button asChild size="lg" className="font-semibold">
            <Link href="/sign-up">Comenzar ahora</Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row">
          <EmeLogo className="text-lg" />
          <p>© {new Date().getFullYear()} EME FIX. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  )
}

function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <EmeLogo className="text-xl" />
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link href="/sign-in">Ingresar</Link>
          </Button>
          <Button asChild size="sm" className="font-semibold">
            <Link href="/sign-up">Registrarse</Link>
          </Button>
        </div>
      </div>
    </header>
  )
}

function StepCard({
  step,
  icon,
  title,
  text,
}: {
  step: string
  icon: React.ReactNode
  title: string
  text: string
}) {
  return (
    <div className="relative flex flex-col gap-3 rounded-xl border border-border bg-card p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </span>
        <span className="text-3xl font-extrabold text-primary/30">{step}</span>
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{text}</p>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode
  title: string
  text: string
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card/60 p-6">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </span>
      <h3 className="mt-1 font-semibold">{title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{text}</p>
    </div>
  )
}
