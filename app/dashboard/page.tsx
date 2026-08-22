import Link from "next/link"
import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/session"
import { getMyOrders } from "@/app/actions/orders"
import { AppHeader } from "@/components/app-header"
import { NewOrderDialog } from "@/components/new-order-dialog"
import { StatusBadge } from "@/components/status-badge"
import { QUOTE_META, formatCurrency, formatDate } from "@/lib/orders"
import { Smartphone, ChevronRight, PackageOpen } from "lucide-react"
import { cn } from "@/lib/utils"

export default async function DashboardPage() {
  const user = await getSessionUser()
  if (!user) redirect("/sign-in")
  if (user.role === "technician") redirect("/tecnico")

  const orders = await getMyOrders()

  return (
    <div className="min-h-screen">
      <AppHeader name={user.name} email={user.email} role={user.role} />

      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Mis reparaciones</h1>
            <p className="text-sm text-muted-foreground">
              Seguí el estado de tus equipos y gestioná tus presupuestos.
            </p>
          </div>
          <NewOrderDialog />
        </div>

        {orders.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="mt-8 grid gap-4">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/dashboard/orders/${order.id}`}
                className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Smartphone className="h-6 w-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{order.deviceModel}</h3>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                    {order.issueDescription}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span>#{order.id}</span>
                    <span>{formatDate(order.createdAt)}</span>
                    {order.quoteStatus !== "none" && (
                      <span className={cn("font-medium", QUOTE_META[order.quoteStatus]?.className)}>
                        {QUOTE_META[order.quoteStatus]?.label}
                        {order.quoteAmount ? ` · ${formatCurrency(order.quoteAmount)}` : ""}
                      </span>
                    )}
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="mt-10 flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-card/40 px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
        <PackageOpen className="h-7 w-7" />
      </span>
      <div>
        <h3 className="font-semibold">Todavía no tenés reparaciones</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Creá tu primera solicitud para empezar a seguir tu equipo.
        </p>
      </div>
      <NewOrderDialog />
    </div>
  )
}
