import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft, CheckCircle2, Clock, User, Smartphone, Wrench } from "lucide-react"

import {
  getOrderForTechnician,
  sendQuote,
  updateDeviceData,
  updateOrderStatus,
} from "@/app/actions/orders"

import { getSessionUser } from "@/lib/session"
import { AppHeader } from "@/components/app-header"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { formatCurrency, formatDate } from "@/lib/orders"

export default async function TechnicianOrderPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await getSessionUser()

  if (!user) {
    redirect("/sign-in")
  }

  if (user.role !== "technician") {
    redirect("/dashboard")
  }

  const { id } = await params
  const orderId = Number(id)

  if (!Number.isInteger(orderId)) {
    notFound()
  }

  const result = await getOrderForTechnician(orderId)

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

      <main className="mx-auto max-w-6xl px-4 py-8">

        {/* Back */}
        <div className="mb-6">
          <Button variant="ghost" asChild>
            <Link href="/tecnico">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver al panel
            </Link>
          </Button>
        </div>

        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">
                Reparación #{order.id}
              </h1>

              <StatusBadge status={order.status} />
            </div>

            <p className="mt-2 text-muted-foreground">
              {order.deviceModel} · {order.customerName}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">

          {/* Main */}
          <div className="space-y-6 lg:col-span-2">

            {/* Cliente */}
            <section className="rounded-xl border bg-card p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <User className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-semibold">
                    Información del cliente
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Datos de contacto
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <InfoItem
                  label="Nombre"
                  value={order.customerName}
                />

                <InfoItem
                  label="Teléfono"
                  value={order.customerPhone || "No indicado"}
                />
              </div>
            </section>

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
                    Datos proporcionados por el cliente
                  </p>
                </div>
              </div>

              <form
                action={async (formData) => {
                  "use server"
                  await updateDeviceData(order.id, formData)
                }}
                className="space-y-4"
              >
                <div className="grid gap-4 sm:grid-cols-2">

                  <div className="space-y-2">
                    <Label htmlFor="deviceModel">
                      Modelo
                    </Label>

                    <Input
                      id="deviceModel"
                      name="deviceModel"
                      defaultValue={order.deviceModel}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deviceColor">
                      Color
                    </Label>

                    <Input
                      id="deviceColor"
                      name="deviceColor"
                      defaultValue={order.deviceColor ?? ""}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="imei">
                      IMEI
                    </Label>

                    <Input
                      id="imei"
                      name="imei"
                      defaultValue={order.imei ?? ""}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="passcode">
                      Código de desbloqueo
                    </Label>

                    <Input
                      id="passcode"
                      name="passcode"
                      defaultValue={order.passcode ?? ""}
                    />
                  </div>

                </div>

                <div className="space-y-2">
                  <Label htmlFor="technicianNotes">
                    Notas internas del técnico
                  </Label>

                  <Textarea
                    id="technicianNotes"
                    name="technicianNotes"
                    defaultValue={order.technicianNotes ?? ""}
                    rows={4}
                    placeholder="Diagnóstico, piezas necesarias, observaciones..."
                  />
                </div>

                <Button type="submit">
                  Guardar información
                </Button>
              </form>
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
            <section className="rounded-xl border bg-card p-6">
              <div className="mb-5">
                <h2 className="font-semibold">
                  Presupuesto
                </h2>

                <p className="text-sm text-muted-foreground">
                  Envía un presupuesto al cliente para que pueda aprobarlo.
                </p>
              </div>

              {order.quoteAmount && (
                <div className="mb-5 rounded-lg bg-primary/10 p-4">
                  <p className="text-sm text-muted-foreground">
                    Presupuesto actual
                  </p>

                  <p className="text-2xl font-bold">
                    {formatCurrency(order.quoteAmount)}
                  </p>

                  {order.quoteNotes && (
                    <p className="mt-2 text-sm">
                      {order.quoteNotes}
                    </p>
                  )}
                </div>
              )}

              <form
                action={async (formData) => {
                  "use server"
                  await sendQuote(order.id, formData)
                }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="quoteAmount">
                    Importe
                  </Label>

                  <Input
                    id="quoteAmount"
                    name="quoteAmount"
                    type="number"
                    min="1"
                    step="1"
                    defaultValue={order.quoteAmount ?? ""}
                    placeholder="Ej: 120"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quoteNotes">
                    Observaciones del presupuesto
                  </Label>

                  <Textarea
                    id="quoteNotes"
                    name="quoteNotes"
                    defaultValue={order.quoteNotes ?? ""}
                    rows={3}
                    placeholder="Ej: Cambio de pantalla original + mano de obra."
                  />
                </div>

                <Button type="submit" className="font-semibold">
                  Enviar presupuesto
                </Button>
              </form>
            </section>

            {/* Estado */}
            <section className="rounded-xl border bg-card p-6">
              <div className="mb-5">
                <h2 className="font-semibold">
                  Actualizar estado
                </h2>

                <p className="text-sm text-muted-foreground">
                  Actualiza el progreso de la reparación.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">

                <StatusButton
                  orderId={order.id}
                  status="in_progress"
                  label="En reparación"
                />

                <StatusButton
                  orderId={order.id}
                  status="completed"
                  label="Reparación completada"
                />

                <StatusButton
                  orderId={order.id}
                  status="delivered"
                  label="Equipo entregado"
                />

                <StatusButton
                  orderId={order.id}
                  status="cancelled"
                  label="Cancelar reparación"
                />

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

                <InfoItem
                  label="Creada"
                  value={formatDate(order.createdAt)}
                />

                <InfoItem
                  label="Última actualización"
                  value={formatDate(order.updatedAt)}
                />
              </div>
            </section>

            {/* Timeline */}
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

                    <p className="text-sm font-medium">
                      <StatusBadge status={event.status} />
                    </p>

                    {event.message && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {event.message}
                      </p>
                    )}

                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(event.createdAt)}
                    </p>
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

      <p className="mt-1 text-sm font-medium break-words">
        {value}
      </p>
    </div>
  )
}

function StatusButton({
  orderId,
  status,
  label,
}: {
  orderId: number
  status: "in_progress" | "completed" | "delivered" | "cancelled"
  label: string
}) {
  return (
    <form
      action={async () => {
        "use server"
        await updateOrderStatus(orderId, status, label)
      }}
    >
      <Button
        type="submit"
        variant={status === "cancelled" ? "destructive" : "outline"}
        className="w-full"
      >
        {status === "completed" && (
          <CheckCircle2 className="mr-2 h-4 w-4" />
        )}

        {label}
      </Button>
    </form>
  )
}