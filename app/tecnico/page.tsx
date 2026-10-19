
import Link from "next/link"
import { redirect } from "next/navigation"

import { getAllOrders } from "@/app/actions/orders"
import { getSessionUser } from "@/lib/session"

import { AppHeader } from "@/components/app-header"
import { StatusBadge } from "@/components/status-badge"

import { formatDate, formatCurrency } from "@/lib/orders"

import {
  Smartphone,
  Clock,
  Wrench,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  CircleDollarSign,
} from "lucide-react"

export default async function TechnicianDashboard() {
  const user = await getSessionUser()

  if (!user) {
    redirect("/sign-in")
  }

  if (user.role !== "technician") {
    redirect("/dashboard")
  }

  const orders = await getAllOrders()

  const activeOrders = orders.filter(
    (order) =>
      order.status === "requested" ||
      order.status === "quoted" ||
      order.status === "in_progress"
  )

  const waitingQuote = orders.filter(
    (order) => order.status === "requested"
  )

  const inProgress = orders.filter(
    (order) => order.status === "in_progress"
  )

  const completed = orders.filter(
    (order) => order.status === "completed"
  )

  // ---------------- Cobros ----------------

  const ordersWithAmount = orders.filter(
    (order) => order.quoteAmount && order.quoteAmount > 0
  )

  // =========================================================
  // ARS
  // =========================================================

  const arsOrders = ordersWithAmount.filter(
    (order) => order.quoteCurrency === "ARS"
  )

  const arsPaidOrders = arsOrders.filter(
    (order) => order.paymentStatus === "paid"
  )

  const arsPendingOrders = arsOrders.filter(
    (order) => order.paymentStatus !== "paid"
  )

  const arsPaidTotal = arsPaidOrders.reduce(
    (total, order) => total + (order.quoteAmount ?? 0),
    0
  )

  const arsPendingTotal = arsPendingOrders.reduce(
    (total, order) => total + (order.quoteAmount ?? 0),
    0
  )

  const arsBilledTotal = arsPaidTotal + arsPendingTotal

  const arsPaidPercentage =
    arsBilledTotal > 0
      ? Math.round((arsPaidTotal / arsBilledTotal) * 100)
      : 0

  const arsPendingPercentage =
    arsBilledTotal > 0
      ? 100 - arsPaidPercentage
      : 0

  // =========================================================
  // USD
  // =========================================================

  const usdOrders = ordersWithAmount.filter(
    (order) => order.quoteCurrency === "USD"
  )

  const usdPaidOrders = usdOrders.filter(
    (order) => order.paymentStatus === "paid"
  )

  const usdPendingOrders = usdOrders.filter(
    (order) => order.paymentStatus !== "paid"
  )

  const usdPaidTotal = usdPaidOrders.reduce(
    (total, order) => total + (order.quoteAmount ?? 0),
    0
  )

  const usdPendingTotal = usdPendingOrders.reduce(
    (total, order) => total + (order.quoteAmount ?? 0),
    0
  )

  const usdBilledTotal = usdPaidTotal + usdPendingTotal

  const usdPaidPercentage =
    usdBilledTotal > 0
      ? Math.round((usdPaidTotal / usdBilledTotal) * 100)
      : 0

  const usdPendingPercentage =
    usdBilledTotal > 0
      ? 100 - usdPaidPercentage
      : 0

  return (
    <div className="min-h-screen">
      <AppHeader
        name={user.name}
        email={user.email}
        role={user.role}
      />

      <main className="mx-auto max-w-7xl px-4 py-8">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">
            Panel del técnico
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Gestioná las reparaciones y pedidos del taller.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Reparaciones activas"
            value={activeOrders.length}
            icon={<Wrench className="h-5 w-5" />}
          />

          <StatCard
            title="Esperando presupuesto"
            value={waitingQuote.length}
            icon={<Clock className="h-5 w-5" />}
          />

          <StatCard
            title="En reparación"
            value={inProgress.length}
            icon={<Smartphone className="h-5 w-5" />}
          />

          <StatCard
            title="Completadas"
            value={completed.length}
            icon={<CheckCircle2 className="h-5 w-5" />}
          />
        </div>

        {/* =====================================================
            COBROS
        ====================================================== */}

        <section className="mt-10">

          <div className="mb-5">
            <h2 className="text-xl font-semibold">
              Resumen de cobros
            </h2>

            <p className="text-sm text-muted-foreground">
              Control de reparaciones pagadas y pendientes de pago.
            </p>
          </div>

          {/* ===================================================
              PESOS ARGENTINOS
          ==================================================== */}

          <div className="mb-10">

            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CircleDollarSign className="h-5 w-5" />
              </div>

              <div>
                <h3 className="font-semibold">
                  Pesos argentinos ($)
                </h3>

                <p className="text-sm text-muted-foreground">
                  Cobros registrados en pesos argentinos.
                </p>
              </div>
            </div>

            {/* Totales ARS */}
            <div className="grid gap-4 md:grid-cols-3">

              {/* Pendiente */}
              <div className="rounded-xl border bg-card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Pendiente de cobro
                    </p>

                    <p className="mt-2 text-2xl font-bold">
                      {formatCurrency(arsPendingTotal, "ARS")}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {arsPendingOrders.length}{" "}
                      {arsPendingOrders.length === 1
                        ? "reparación"
                        : "reparaciones"}
                    </p>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-500/10 text-yellow-600">
                    <Clock className="h-5 w-5" />
                  </div>
                </div>
              </div>

              {/* Cobrado */}
              <div className="rounded-xl border bg-card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Cobrado
                    </p>

                    <p className="mt-2 text-2xl font-bold">
                      {formatCurrency(arsPaidTotal, "ARS")}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {arsPaidOrders.length}{" "}
                      {arsPaidOrders.length === 1
                        ? "reparación"
                        : "reparaciones"}
                    </p>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10 text-green-600">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                </div>
              </div>

              {/* Total */}
              <div className="rounded-xl border bg-card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Total facturado
                    </p>

                    <p className="mt-2 text-2xl font-bold">
                      {formatCurrency(arsBilledTotal, "ARS")}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Todas las reparaciones en pesos
                    </p>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <CircleDollarSign className="h-5 w-5" />
                  </div>
                </div>
              </div>

            </div>

            {/* Chart + lista ARS */}
            <div className="mt-4 grid gap-4 lg:grid-cols-2">

              {/* Chart ARS */}
              <div className="rounded-xl border bg-card p-6">

                <div className="mb-5">
                  <h3 className="font-semibold">
                    Distribución de cobros · $
                  </h3>

                  <p className="text-sm text-muted-foreground">
                    Porcentaje del importe total facturado en pesos.
                  </p>
                </div>

                {arsBilledTotal > 0 ? (
                  <div className="flex flex-col items-center justify-center gap-6 sm:flex-row">

                    <div
                      className="relative h-44 w-44 shrink-0 rounded-full"
                      style={{
                        background: `conic-gradient(
                          var(--primary) 0% ${arsPaidPercentage}%,
                          hsl(var(--muted)) ${arsPaidPercentage}% 100%
                        )`,
                      }}
                    >
                      <div className="absolute inset-6 flex items-center justify-center rounded-full bg-card">
                        <div className="text-center">
                          <p className="text-3xl font-bold">
                            {arsPaidPercentage}%
                          </p>

                          <p className="text-xs text-muted-foreground">
                            cobrado
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">

                      <div className="flex items-center gap-3">
                        <span className="h-3 w-3 rounded-full bg-primary" />

                        <div>
                          <p className="text-sm font-medium">
                            Cobrado
                          </p>

                          <p className="text-sm text-muted-foreground">
                            {arsPaidPercentage}% ·{" "}
                            {formatCurrency(arsPaidTotal, "ARS")}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="h-3 w-3 rounded-full bg-muted" />

                        <div>
                          <p className="text-sm font-medium">
                            Pendiente
                          </p>

                          <p className="text-sm text-muted-foreground">
                            {arsPendingPercentage}% ·{" "}
                            {formatCurrency(arsPendingTotal, "ARS")}
                          </p>
                        </div>
                      </div>

                    </div>
                  </div>
                ) : (
                  <div className="flex min-h-44 items-center justify-center text-center">
                    <div>
                      <CircleDollarSign className="mx-auto h-10 w-10 text-muted-foreground" />

                      <p className="mt-3 font-medium">
                        No hay cobros en pesos
                      </p>

                      <p className="mt-1 text-sm text-muted-foreground">
                        Cuando agregues presupuestos en pesos aparecerán aquí.
                      </p>
                    </div>
                  </div>
                )}

              </div>

              {/* Lista ARS */}
              <div className="rounded-xl border bg-card p-6">

                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <CreditCard className="h-5 w-5" />
                  </div>

                  <div>
                    <h3 className="font-semibold">
                      Cobros en pesos
                    </h3>

                    <p className="text-sm text-muted-foreground">
                      Reparaciones con presupuesto en $.
                    </p>
                  </div>
                </div>

                {arsOrders.length === 0 ? (
                  <div className="rounded-lg bg-muted/50 p-6 text-center">
                    <p className="text-sm font-medium">
                      No hay reparaciones en pesos.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">

                    {arsOrders.slice(0, 6).map((order) => (
                      <Link
                        key={order.id}
                        href={`/tecnico/orders/${order.id}`}
                        className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Smartphone className="h-4 w-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            #{order.id} · {order.deviceModel}
                          </p>

                          <p className="truncate text-xs text-muted-foreground">
                            {order.customerName}
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="text-sm font-semibold">
                            {formatCurrency(
                              order.quoteAmount ?? 0,
                              "ARS"
                            )}
                          </p>

                          <p
                            className={`text-xs font-medium ${
                              order.paymentStatus === "paid"
                                ? "text-green-600"
                                : "text-yellow-600"
                            }`}
                          >
                            {order.paymentStatus === "paid"
                              ? "Pagado"
                              : "Pendiente"}
                          </p>
                        </div>

                        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                      </Link>
                    ))}

                    {arsOrders.length > 6 && (
                      <p className="pt-2 text-center text-xs text-muted-foreground">
                        Mostrando las primeras 6 reparaciones en pesos.
                      </p>
                    )}

                  </div>
                )}

              </div>

            </div>
          </div>

          {/* ===================================================
              DÓLARES
          ==================================================== */}

          <div>

            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CircleDollarSign className="h-5 w-5" />
              </div>

              <div>
                <h3 className="font-semibold">
                  Dólares (US$)
                </h3>

                <p className="text-sm text-muted-foreground">
                  Cobros registrados en dólares estadounidenses.
                </p>
              </div>
            </div>

            {/* Totales USD */}
            <div className="grid gap-4 md:grid-cols-3">

              {/* Pendiente */}
              <div className="rounded-xl border bg-card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Pendiente de cobro
                    </p>

                    <p className="mt-2 text-2xl font-bold">
                      {formatCurrency(usdPendingTotal, "USD")}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {usdPendingOrders.length}{" "}
                      {usdPendingOrders.length === 1
                        ? "reparación"
                        : "reparaciones"}
                    </p>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-500/10 text-yellow-600">
                    <Clock className="h-5 w-5" />
                  </div>
                </div>
              </div>

              {/* Cobrado */}
              <div className="rounded-xl border bg-card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Cobrado
                    </p>

                    <p className="mt-2 text-2xl font-bold">
                      {formatCurrency(usdPaidTotal, "USD")}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {usdPaidOrders.length}{" "}
                      {usdPaidOrders.length === 1
                        ? "reparación"
                        : "reparaciones"}
                    </p>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10 text-green-600">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                </div>
              </div>

              {/* Total */}
              <div className="rounded-xl border bg-card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Total facturado
                    </p>

                    <p className="mt-2 text-2xl font-bold">
                      {formatCurrency(usdBilledTotal, "USD")}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Todas las reparaciones en dólares
                    </p>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <CircleDollarSign className="h-5 w-5" />
                  </div>
                </div>
              </div>

            </div>

            {/* Chart + lista USD */}
            <div className="mt-4 grid gap-4 lg:grid-cols-2">

              {/* Chart USD */}
              <div className="rounded-xl border bg-card p-6">

                <div className="mb-5">
                  <h3 className="font-semibold">
                    Distribución de cobros · US$
                  </h3>

                  <p className="text-sm text-muted-foreground">
                    Porcentaje del importe total facturado en dólares.
                  </p>
                </div>

                {usdBilledTotal > 0 ? (
                  <div className="flex flex-col items-center justify-center gap-6 sm:flex-row">

                    <div
                      className="relative h-44 w-44 shrink-0 rounded-full"
                      style={{
                        background: `conic-gradient(
                          var(--primary) 0% ${usdPaidPercentage}%,
                          hsl(var(--muted)) ${usdPaidPercentage}% 100%
                        )`,
                      }}
                    >
                      <div className="absolute inset-6 flex items-center justify-center rounded-full bg-card">
                        <div className="text-center">
                          <p className="text-3xl font-bold">
                            {usdPaidPercentage}%
                          </p>

                          <p className="text-xs text-muted-foreground">
                            cobrado
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">

                      <div className="flex items-center gap-3">
                        <span className="h-3 w-3 rounded-full bg-primary" />

                        <div>
                          <p className="text-sm font-medium">
                            Cobrado
                          </p>

                          <p className="text-sm text-muted-foreground">
                            {usdPaidPercentage}% ·{" "}
                            {formatCurrency(usdPaidTotal, "USD")}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="h-3 w-3 rounded-full bg-muted" />

                        <div>
                          <p className="text-sm font-medium">
                            Pendiente
                          </p>

                          <p className="text-sm text-muted-foreground">
                            {usdPendingPercentage}% ·{" "}
                            {formatCurrency(usdPendingTotal, "USD")}
                          </p>
                        </div>
                      </div>

                    </div>
                  </div>
                ) : (
                  <div className="flex min-h-44 items-center justify-center text-center">
                    <div>
                      <CircleDollarSign className="mx-auto h-10 w-10 text-muted-foreground" />

                      <p className="mt-3 font-medium">
                        No hay cobros en dólares
                      </p>

                      <p className="mt-1 text-sm text-muted-foreground">
                        Cuando agregues presupuestos en dólares aparecerán aquí.
                      </p>
                    </div>
                  </div>
                )}

              </div>

              {/* Lista USD */}
              <div className="rounded-xl border bg-card p-6">

                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <CreditCard className="h-5 w-5" />
                  </div>

                  <div>
                    <h3 className="font-semibold">
                      Cobros en dólares
                    </h3>

                    <p className="text-sm text-muted-foreground">
                      Reparaciones con presupuesto en US$.
                    </p>
                  </div>
                </div>

                {usdOrders.length === 0 ? (
                  <div className="rounded-lg bg-muted/50 p-6 text-center">
                    <p className="text-sm font-medium">
                      No hay reparaciones en dólares.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">

                    {usdOrders.slice(0, 6).map((order) => (
                      <Link
                        key={order.id}
                        href={`/tecnico/orders/${order.id}`}
                        className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Smartphone className="h-4 w-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            #{order.id} · {order.deviceModel}
                          </p>

                          <p className="truncate text-xs text-muted-foreground">
                            {order.customerName}
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="text-sm font-semibold">
                            {formatCurrency(
                              order.quoteAmount ?? 0,
                              "USD"
                            )}
                          </p>

                          <p
                            className={`text-xs font-medium ${
                              order.paymentStatus === "paid"
                                ? "text-green-600"
                                : "text-yellow-600"
                            }`}
                          >
                            {order.paymentStatus === "paid"
                              ? "Pagado"
                              : "Pendiente"}
                          </p>
                        </div>

                        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                      </Link>
                    ))}

                    {usdOrders.length > 6 && (
                      <p className="pt-2 text-center text-xs text-muted-foreground">
                        Mostrando las primeras 6 reparaciones en dólares.
                      </p>
                    )}

                  </div>
                )}

              </div>

            </div>
          </div>

        </section>

        {/* =====================================================
            TODAS LAS REPARACIONES
        ====================================================== */}

        <div className="mt-10">

          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                Reparaciones
              </h2>

              <p className="text-sm text-muted-foreground">
                Últimas solicitudes recibidas.
              </p>
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-xl border border-dashed p-12 text-center">
              <Smartphone className="mx-auto h-10 w-10 text-muted-foreground" />

              <h3 className="mt-4 font-semibold">
                No hay reparaciones
              </h3>

              <p className="mt-1 text-sm text-muted-foreground">
                Todavía no se han recibido solicitudes.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border">
              <div className="divide-y">

                {orders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/tecnico/orders/${order.id}`}
                    className="flex items-center gap-4 p-4 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Smartphone className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">

                        <h3 className="font-semibold">
                          #{order.id} · {order.deviceModel}
                        </h3>

                        <StatusBadge status={order.status} />

                        {order.quoteAmount && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                              order.paymentStatus === "paid"
                                ? "bg-green-500/10 text-green-600"
                                : "bg-yellow-500/10 text-yellow-600"
                            }`}
                          >
                            {order.paymentStatus === "paid"
                              ? "Pagado"
                              : "Pendiente de pago"}
                          </span>
                        )}

                      </div>

                      <p className="mt-1 text-sm text-muted-foreground">
                        {order.customerName}
                      </p>

                      <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                        {order.issueDescription}
                      </p>
                    </div>

                    <div className="hidden text-right sm:block">

                      <p className="text-xs text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </p>

                      {order.quoteAmount && (
                        <p className="mt-1 text-sm font-medium">
                          {formatCurrency(
                            order.quoteAmount,
                            order.quoteCurrency
                          )}
                        </p>
                      )}

                    </div>

                    <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />

                  </Link>
                ))}

              </div>
            </div>
          )}

        </div>

      </main>
    </div>
  )
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string
  value: number
  icon: React.ReactNode
}) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-center justify-between">

        <div>
          <p className="text-sm text-muted-foreground">
            {title}
          </p>

          <p className="mt-2 text-3xl font-bold">
            {value}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>

      </div>
    </div>
  )
}