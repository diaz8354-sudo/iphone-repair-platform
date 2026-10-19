import Link from "next/link"
import { notFound, redirect } from "next/navigation"

import {
  getOrderForTechnician,
  sendQuote,
  updateDeviceData,
  updateOrderStatus,
  markOrderAsPaid,
} from "@/app/actions/orders"

import { getSessionUser } from "@/lib/session"

import { AppHeader } from "@/components/app-header"
import { StatusBadge } from "@/components/status-badge"

import {
  formatCurrency,
  formatDate,
  TECH_STATUS_OPTIONS,
} from "@/lib/orders"

import {
  ArrowLeft,
  Smartphone,
  User,
  Phone,
  Wrench,
  CreditCard,
  FileText,
} from "lucide-react"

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

  const data = await getOrderForTechnician(orderId)

  if (!data) {
    notFound()
  }

  const { order, events } = data

  return (
    <div className="min-h-screen">
      <AppHeader
        name={user.name}
        email={user.email}
        role={user.role}
      />

      <main className="mx-auto max-w-6xl px-4 py-8">

        {/* Volver */}
        <div className="mb-6">
          <Link
            href="/tecnico"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al panel
          </Link>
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

            <p className="mt-2 text-sm text-muted-foreground">
              Creada el {formatDate(order.createdAt)}
            </p>
          </div>

          {order.quoteAmount && (
            <div className="rounded-xl border bg-card px-5 py-4">
              <p className="text-xs text-muted-foreground">
                Presupuesto
              </p>

              <p className="mt-1 text-xl font-bold">
                {formatCurrency(
                  order.quoteAmount,
                  order.quoteCurrency
                )}
              </p>

              <p className="text-xs text-muted-foreground">
                {order.paymentStatus === "paid"
                  ? "Pagado"
                  : "Pendiente de pago"}
              </p>
            </div>
          )}

        </div>

        <div className="grid gap-6 lg:grid-cols-3">

          {/* Columna principal */}
          <div className="space-y-6 lg:col-span-2">

            {/* Datos del cliente */}
            <section className="rounded-xl border bg-card p-6">

              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <User className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-semibold">
                    Cliente
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    Información del cliente
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">

                <div>
                  <p className="text-xs text-muted-foreground">
                    Nombre
                  </p>

                  <p className="mt-1 font-medium">
                    {order.customerName}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Teléfono
                  </p>

                  <div className="mt-1 flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />

                    <p className="font-medium">
                      {order.customerPhone || "No indicado"}
                    </p>
                  </div>
                </div>

              </div>

            </section>

            {/* Información del equipo */}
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
                    Datos técnicos del dispositivo
                  </p>
                </div>
              </div>

              <form
                action={updateDeviceData.bind(null, order.id)}
                className="space-y-5"
              >

                <div className="grid gap-4 sm:grid-cols-2">

                  <div>
                    <label
                      htmlFor="deviceModel"
                      className="text-sm font-medium"
                    >
                      Modelo
                    </label>

                    <input
                      id="deviceModel"
                      name="deviceModel"
                      defaultValue={order.deviceModel}
                      className="mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="deviceColor"
                      className="text-sm font-medium"
                    >
                      Color
                    </label>

                    <input
                      id="deviceColor"
                      name="deviceColor"
                      defaultValue={order.deviceColor ?? ""}
                      className="mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="imei"
                      className="text-sm font-medium"
                    >
                      IMEI
                    </label>

                    <input
                      id="imei"
                      name="imei"
                      defaultValue={order.imei ?? ""}
                      className="mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="passcode"
                      className="text-sm font-medium"
                    >
                      Código de acceso
                    </label>

                    <input
                      id="passcode"
                      name="passcode"
                      defaultValue={order.passcode ?? ""}
                      className="mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    />
                  </div>

                </div>

                <div>
                  <label
                    htmlFor="technicianNotes"
                    className="text-sm font-medium"
                  >
                    Notas del técnico
                  </label>

                  <textarea
                    id="technicianNotes"
                    name="technicianNotes"
                    defaultValue={order.technicianNotes ?? ""}
                    rows={4}
                    className="mt-2 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    placeholder="Agregá observaciones, diagnóstico o información técnica..."
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Guardar datos del equipo
                </button>

              </form>

            </section>

            {/* Problema reportado */}
            <section className="rounded-xl border bg-card p-6">

              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileText className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-semibold">
                    Problema reportado
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    Descripción proporcionada por el cliente
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-muted/50 p-4">
                <p className="whitespace-pre-wrap text-sm">
                  {order.issueDescription}
                </p>
              </div>

            </section>

            {/* Presupuesto */}
            <section className="rounded-xl border bg-card p-6">

              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <CreditCard className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-semibold">
                    Presupuesto
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    Enviar o actualizar el presupuesto de reparación
                  </p>
                </div>
              </div>

              <form
                action={sendQuote.bind(null, order.id)}
                className="space-y-5"
              >

                <div className="grid gap-4 sm:grid-cols-2">

                  <div>
                    <label
                      htmlFor="quoteAmount"
                      className="text-sm font-medium"
                    >
                      Importe
                    </label>

                    <input
                      id="quoteAmount"
                      name="quoteAmount"
                      type="number"
                      min="1"
                      step="1"
                      defaultValue={order.quoteAmount ?? ""}
                      className="mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      placeholder="Ej. 150000"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="quoteCurrency"
                      className="text-sm font-medium"
                    >
                      Moneda
                    </label>

                    <select
                      id="quoteCurrency"
                      name="quoteCurrency"
                      defaultValue={order.quoteCurrency ?? "ARS"}
                      className="mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="ARS">
                        $ Pesos argentinos
                      </option>

                      <option value="USD">
                        US$ Dólares
                      </option>
                    </select>
                  </div>

                </div>

                <div>
                  <label
                    htmlFor="quoteNotes"
                    className="text-sm font-medium"
                  >
                    Notas del presupuesto
                  </label>

                  <textarea
                    id="quoteNotes"
                    name="quoteNotes"
                    defaultValue={order.quoteNotes ?? ""}
                    rows={4}
                    className="mt-2 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    placeholder="Detalle del trabajo, piezas, condiciones, etc."
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  {order.quoteAmount
                    ? "Actualizar presupuesto"
                    : "Enviar presupuesto"}
                </button>

              </form>

              {order.quoteAmount && (
                <div className="mt-6 rounded-lg border bg-muted/30 p-4">

                  <p className="text-sm font-medium">
                    Presupuesto actual
                  </p>

                  <p className="mt-1 text-2xl font-bold">
                    {formatCurrency(
                      order.quoteAmount,
                      order.quoteCurrency
                    )}
                  </p>

                  {order.quoteNotes && (
                    <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                      {order.quoteNotes}
                    </p>
                  )}

                  <p className="mt-2 text-xs text-muted-foreground">
                    Estado: {order.quoteStatus}
                  </p>

                </div>
              )}

            </section>

            {/* Pago */}
            <section className="rounded-xl border bg-card p-6">

              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <CreditCard className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-semibold">
                    Pago
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    Estado del cobro de la reparación
                  </p>
                </div>
              </div>

              {order.paymentStatus === "paid" ? (

                <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-4">

                  <p className="font-semibold text-green-600">
                    Pago registrado
                  </p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Importe:{" "}
                    {formatCurrency(
                      order.quoteAmount,
                      order.quoteCurrency
                    )}
                  </p>

                  {order.paidAt && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Registrado el {formatDate(order.paidAt)}
                    </p>
                  )}

                </div>

              ) : (

                <div>

                  <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4">

                    <p className="font-semibold text-yellow-600">
                      Pendiente de pago
                    </p>

                    {order.quoteAmount && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        Importe a cobrar:{" "}
                        {formatCurrency(
                          order.quoteAmount,
                          order.quoteCurrency
                        )}
                      </p>
                    )}

                  </div>

                  <form
                    action={markOrderAsPaid.bind(null, order.id)}
                    className="mt-4"
                  >
                    <button
                      type="submit"
                      disabled={!order.quoteAmount}
                      className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
                    >
                      Registrar pago
                    </button>
                  </form>

                </div>

              )}

            </section>

          </div>

          {/* Sidebar */}
          <aside className="space-y-6">

            {/* Estado */}
            <section className="rounded-xl border bg-card p-6">

              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Wrench className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-semibold">
                    Estado
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    Actualizar reparación
                  </p>
                </div>
              </div>

              <form
                action={async (formData) => {
                  "use server"

                  const status = String(
                    formData.get("status") ?? ""
                  ) as Parameters<typeof updateOrderStatus>[1]

                  const message = String(
                    formData.get("message") ?? ""
                  )

                  await updateOrderStatus(
                    order.id,
                    status,
                    message
                  )
                }}
                className="space-y-4"
              >

                <div>
                  <label
                    htmlFor="status"
                    className="text-sm font-medium"
                  >
                    Estado
                  </label>

                  <select
                    id="status"
                    name="status"
                    defaultValue={order.status}
                    className="mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {TECH_STATUS_OPTIONS.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="text-sm font-medium"
                  >
                    Nota del cambio
                  </label>

                  <textarea
                    id="message"
                    name="message"
                    rows={3}
                    className="mt-2 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    placeholder="Ej. Se recibió el equipo..."
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Actualizar estado
                </button>

              </form>

            </section>

            {/* Resumen */}
            <section className="rounded-xl border bg-card p-6">

              <h2 className="mb-4 font-semibold">
                Resumen
              </h2>

              <div className="space-y-4 text-sm">

                <div>
                  <p className="text-xs text-muted-foreground">
                    Equipo
                  </p>

                  <p className="mt-1 font-medium">
                    {order.deviceModel}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Color
                  </p>

                  <p className="mt-1 font-medium">
                    {order.deviceColor || "No indicado"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    IMEI
                  </p>

                  <p className="mt-1 break-all font-medium">
                    {order.imei || "No indicado"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Presupuesto
                  </p>

                  <p className="mt-1 font-medium">
                    {order.quoteAmount
                      ? formatCurrency(
                          order.quoteAmount,
                          order.quoteCurrency
                        )
                      : "Sin presupuesto"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Pago
                  </p>

                  <p className="mt-1 font-medium">
                    {order.paymentStatus === "paid"
                      ? "Pagado"
                      : "Pendiente"}
                  </p>
                </div>

                {order.paidAt && (
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Fecha de pago
                    </p>

                    <p className="mt-1 font-medium">
                      {formatDate(order.paidAt)}
                    </p>
                  </div>
                )}

              </div>

            </section>

            {/* Historial */}
            <section className="rounded-xl border bg-card p-6">

              <h2 className="mb-5 font-semibold">
                Historial
              </h2>

              {events.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No hay eventos registrados.
                </p>
              ) : (
                <div className="space-y-4">

                  {events.map((event) => (
                    <div
                      key={event.id}
                      className="border-l-2 border-primary/30 pl-4"
                    >

                      <div className="flex items-center justify-between gap-3">

                        <p className="text-sm font-medium">
                          {event.status}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          {formatDate(event.createdAt)}
                        </p>

                      </div>

                      {event.message && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {event.message}
                        </p>
                      )}

                    </div>
                  ))}

                </div>
              )}

            </section>

          </aside>

        </div>

      </main>
    </div>
  )
}