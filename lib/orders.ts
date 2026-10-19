export const STATUS_META: Record<
  string,
  { label: string; className: string }
> = {
  requested: {
    label: "Solicitado",
    className: "bg-secondary text-secondary-foreground border-border",
  },
  quoted: {
    label: "Presupuestado",
    className: "bg-primary/15 text-primary border-primary/30",
  },
  in_progress: {
    label: "En reparación",
    className: "bg-chart-2/15 text-chart-2 border-chart-2/30",
  },
  completed: {
    label: "Listo para retirar",
    className: "bg-chart-3/15 text-chart-3 border-chart-3/30",
  },
  delivered: {
    label: "Entregado",
    className: "bg-chart-3/20 text-chart-3 border-chart-3/40",
  },
  cancelled: {
    label: "Cancelado",
    className: "bg-destructive/15 text-destructive border-destructive/30",
  },
}

export const QUOTE_META: Record<string, { label: string; className: string }> = {
  none: { label: "Sin presupuesto", className: "text-muted-foreground" },
  pending: { label: "Presupuesto pendiente", className: "text-primary" },
  approved: { label: "Presupuesto aprobado", className: "text-chart-3" },
  rejected: { label: "Presupuesto rechazado", className: "text-destructive" },
}

export const TECH_STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "requested", label: "Solicitado" },
  { value: "in_progress", label: "En reparación" },
  { value: "completed", label: "Listo para retirar" },
  { value: "delivered", label: "Entregado" },
  { value: "cancelled", label: "Cancelado" },
]

export function formatCurrency(
  amount: number | null | undefined,
  currency: string = "ARS"
): string {
  if (amount == null) return "—"

  const symbol = currency === "USD" ? "US$" : "$"

  return symbol + amount.toLocaleString("es-AR")
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—"
  const d = typeof date === "string" ? new Date(date) : date
  return d.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}
