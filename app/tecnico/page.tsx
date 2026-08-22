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

        {/* Orders */}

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
                          {formatCurrency(order.quoteAmount)}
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