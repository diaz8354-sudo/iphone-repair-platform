import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Smartphone,
  Wrench,
  CircleX,
} from "lucide-react"

import {
  getMyOrder,
  respondToQuote,
} from "@/app/actions/orders"

import { getSessionUser } from "@/lib/session"
import { AppHeader } from "@/components/app-header"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import { formatCurrency, formatDate } from "@/lib/orders"

export default async function ClientOrderPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await getSessionUser()

  if (!user) {
    redirect("/sign-in")
  }

  if (user.role === "technician") {
    redirect("/tecnico")
  }

  const { id } = await params
  const orderId = Number(id)

  if (!Number.isInteger(orderId)) {
    notFound()
  }

  const result = await getMyOrder(orderId)

  if (!result) {
    notFound()
  }

  const { order, events } = result

  return (
    <div className="min-h-screen">
      <AppHeader
        name={user.name}
        email={user.email}
        role={user.role}
      />

      <main className="mx-auto max-w-5xl px-4 py-8">

        {/* Volver */}
        <div className="mb-6">
          <Button variant="ghost" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver a mis reparaciones
            </Link>
          </Button>
        </div>

        {/* Encabezado */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">
              Reparación #{order.id}
            </h1>

            <StatusBadge status={order.status} />
          </div>

          <p className="mt-2 text-muted-foreground">
            {order.deviceModel}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">

          {/* Contenido principal */}
          <div className="space-y-6 lg:col-span-2">

            {/* Equipo */}
            <section className="rounded-xl border bg-card p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Smartphone className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-semibold">
                    Información del equipo
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    Datos de tu dispositivo
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <InfoItem
                  label="Modelo"
                  value={order.deviceModel}
                />

                <InfoItem
                  label="Color"
                  value={order.deviceColor || "No indicado"}
                />

                <InfoItem
                  label="IMEI"
                  value={order.imei || "No indicado"}
                />
              </div>
            </section>

            {/* Problema */}
            <section className="rounded-xl border bg-card p-6">
              <div className="mb-4 flex items-center gap-3">
                <Wrench className="h-5 w-5 text-primary" />

                <h2 className="font-semibold">
                  Problema reportado
                </h2>
              </div>

              <div className="rounded-lg bg-muted/50 p-4 text-sm leading-relaxed">
                {order.issueDescription}
              </div>
            </section>

            {/* Presupuesto */}
            {order.quoteStatus !== "none" && (
              <section className="rounded-xl border bg-card p-6">
                <div className="mb-5">
                  <h2 className="font-semibold">
                    Presupuesto
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    Información proporcionada por el técnico.
                  </p>
                </div>

                {order.quoteAmount && (
                  <div className="rounded-lg bg-primary/10 p-5">
                    <p className="text-sm text-muted-foreground">
                      Importe de la reparación
                    </p>

                    <p className="mt-1 text-3xl font-bold">
                      {formatCurrency(
                        order.quoteAmount,
                        order.quoteCurrency
                      )}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {order.quoteCurrency === "USD"
                        ? "Presupuesto en dólares estadounidenses"
                        : "Presupuesto en pesos argentinos"}
                    </p>

                    {order.quoteNotes && (
                      <div className="mt-4 rounded-lg bg-background/60 p-4">
                        <p className="text-xs font-medium text-muted-foreground">
                          Observaciones
                        </p>

                        <p className="mt-1 text-sm">
                          {order.quoteNotes}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Esperando respuesta */}
                {order.quoteStatus === "pending" && (
                  <div className="mt-5">
                    <div className="mb-4 rounded-lg border border-primary/20 bg-primary/5 p-4">
                      <p className="text-sm font-medium">
                        Presupuesto pendiente de aprobación
                      </p>

                      <p className="mt-1 text-sm text-muted-foreground">
                        Revisa el importe y decide si quieres continuar
                        con la reparación.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">

                      <form
                        action={async () => {
                          "use server"
                          await respondToQuote(order.id, "approved")
                        }}
                      >
                        <Button
                          type="submit"
                          className="w-full font-semibold"
                        >
                          <CheckCircle2 className="mr-2 h-4 w-4" />
                          Aprobar presupuesto
                        </Button>
                      </form>

                      <form
                        action={async () => {
                          "use server"
                          await respondToQuote(order.id, "rejected")
                        }}
                      >
                        <Button
                          type="submit"
                          variant="outline"
                          className="w-full font-semibold"
                        >
                          <CircleX className="mr-2 h-4 w-4" />
                          Rechazar presupuesto
                        </Button>
                      </form>

                    </div>
                  </div>
                )}

                {/* Aprobado */}
                {order.quoteStatus === "approved" && (
                  <div className="mt-5 flex items-center gap-3 rounded-lg border border-green-500/20 bg-green-500/5 p-4">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />

                    <div>
                      <p className="font-medium">
                        Presupuesto aprobado
                      </p>

                      <p className="text-sm text-muted-foreground">
                        La reparación está en curso.
                      </p>
                    </div>
                  </div>
                )}

                {/* Rechazado */}
                {order.quoteStatus === "rejected" && (
                  <div className="mt-5 flex items-center gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-4">
                    <CircleX className="h-5 w-5 text-destructive" />

                    <div>
                      <p className="font-medium">
                        Presupuesto rechazado
                      </p>

                      <p className="text-sm text-muted-foreground">
                        La solicitud de reparación ha sido cancelada.
                      </p>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Estado actual */}
            <section className="rounded-xl border bg-card p-6">
              <div className="mb-5 flex items-center gap-3">
                <Clock className="h-5 w-5 text-primary" />

                <div>
                  <h2 className="font-semibold">
                    Estado de la reparación
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    Seguimiento de tu equipo
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-4">
                <StatusBadge status={order.status} />

                <span className="text-sm text-muted-foreground">
                  Última actualización:{" "}
                  {formatDate(order.updatedAt)}
                </span>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">

            {/* Resumen */}
            <section className="rounded-xl border bg-card p-6">
              <h2 className="font-semibold">
                Resumen
              </h2>

              <div className="mt-5 space-y-4">
                <InfoItem
                  label="Número de reparación"
                  value={`#${order.id}`}
                />

                <InfoItem
                  label="Estado"
                  value={order.status}
                />

                {order.quoteAmount && (
                  <InfoItem
                    label="Presupuesto"
                    value={formatCurrency(
                      order.quoteAmount,
                      order.quoteCurrency
                    )}
                  />
                )}

                <InfoItem
                  label="Fecha de solicitud"
                  value={formatDate(order.createdAt)}
                />

                <InfoItem
                  label="Última actualización"
                  value={formatDate(order.updatedAt)}
                />
              </div>
            </section>

            {/* Historial */}
            <section className="rounded-xl border bg-card p-6">
              <div className="mb-5 flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />

                <h2 className="font-semibold">
                  Historial
                </h2>
              </div>

              <div className="space-y-5">
                {events.map((event) => (
                  <div
                    key={event.id}
                    className="relative pl-6"
                  >
                    <span className="absolute left-0 top-1 flex h-3 w-3 rounded-full bg-primary" />

                    <div>
                      <StatusBadge status={event.status} />

                      {event.message && (
                        <p className="mt-2 text-sm text-muted-foreground">
                          {event.message}
                        </p>
                      )}

                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDate(event.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

          </aside>
        </div>
      </main>
    </div>
  )
}

function InfoItem({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-medium">
        {value}
      </p>
    </div>
  )
}