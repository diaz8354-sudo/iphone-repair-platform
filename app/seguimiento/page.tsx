
"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"
import { ArrowLeft, Search, Smartphone, Clock3, CreditCard, History, ShieldCheck } from "lucide-react"
import { EmeLogo } from "@/components/eme-logo"
import {
  getPublicOrderByTrackingCode,
  respondToPublicQuote,
} from "@/app/actions/orders"

const statusLabels: Record<string, string> = {
  requested: "Solicitud recibida",
  quoted: "Presupuesto enviado",
  in_progress: "En reparación",
  completed: "Listo para retirar",
  delivered: "Reparación entregada",
  cancelled: "Reparación cancelada",
}

function formatDate(value: Date | string | null | undefined) {
  if (!value) return "No disponible"

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "No disponible"

  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

function formatAmount(
  amount: number | null | undefined,
  currency: string | null | undefined
) {
  if (amount == null) return null

  const currencyCode =
    currency === "USD" ? "USD" : currency === "ARS" ? "ARS" : null

  if (!currencyCode) return `${amount} ${currency ?? ""}`.trim()

  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: currencyCode,
  }).format(amount)
}

export default function SeguimientoPage() {
  const [code, setCode] = useState("")
  const [result, setResult] = useState<
    Awaited<ReturnType<typeof getPublicOrderByTrackingCode>> | null
  >(null)
  const [loading, setLoading] = useState(false)
  const [responding, setResponding] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError("")
    setNotice("")
    setResult(null)

    try {
      const response = await getPublicOrderByTrackingCode(
        code.trim().toUpperCase()
      )

      if (!response?.order) {
        setError(
          "No encontramos una reparación con ese código. Comprueba que lo has escrito correctamente."
        )
      } else {
        setResult(response)
      }
    } catch {
      setError("No ha sido posible consultar el seguimiento. Inténtalo de nuevo.")
    } finally {
      setLoading(false)
    }
  }

  async function handleQuoteResponse(decision: "approved" | "rejected") {
    if (!result?.order.trackingCode) return

    const confirmation =
      decision === "approved"
        ? "¿Confirmas que aceptas el presupuesto?"
        : "¿Seguro que quieres rechazar el presupuesto?"

    if (!window.confirm(confirmation)) return

    setResponding(true)
    setError("")
    setNotice("")

    try {
      await respondToPublicQuote(result.order.trackingCode, decision)

      const refreshed = await getPublicOrderByTrackingCode(
        result.order.trackingCode
      )

      if (refreshed) setResult(refreshed)

      setNotice(
        decision === "approved"
          ? "Presupuesto aprobado. La reparación puede continuar."
          : "Presupuesto rechazado. La solicitud ha sido cancelada."
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se ha podido registrar tu respuesta."
      )
    } finally {
      setResponding(false)
    }
  }

  const order = result?.order

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-3">
            <EmeLogo className="text-2xl" />
            <span className="hidden border-l border-border pl-3 text-sm text-muted-foreground sm:inline">
              Seguimiento de reparación
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm transition hover:bg-muted"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Página principal</span>
            <span className="sm:hidden">Inicio</span>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
        <section className="mx-auto max-w-2xl text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary">
            <Smartphone className="h-7 w-7" />
          </div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
            EME FIX · Servicio técnico
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Seguimiento de tu reparación
          </h1>
          <p className="mx-auto mt-4 max-w-xl leading-relaxed text-muted-foreground">
            Consulta el estado de tu dispositivo, revisa el presupuesto y sigue
            cada actualización de nuestro servicio técnico.
          </p>
        </section>

        <section className="mx-auto mt-9 max-w-2xl rounded-2xl border border-border bg-card p-5 shadow-xl shadow-black/10 sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <label
              htmlFor="trackingCode"
              className="block text-sm font-semibold"
            >
              Código de seguimiento
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="trackingCode"
                name="trackingCode"
                type="text"
                value={code}
                onChange={(event) =>
                  setCode(event.target.value.toUpperCase())
                }
                placeholder="A1B2C3D4E5F6071829"
                maxLength={18}
                minLength={18}
                pattern="[A-Fa-f0-9]{18}"
                required
                autoComplete="off"
                className="min-w-0 flex-1 rounded-lg border border-input bg-background px-4 py-3 font-mono text-sm tracking-wider outline-none transition placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
              >
                <Search className="h-4 w-4" />
                {loading ? "Consultando..." : "Consultar"}
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              Introduce los 18 caracteres del código que recibiste al registrar
              tu reparación.
            </p>
          </form>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
            >
              {error}
            </div>
          )}
          {notice && (
            <div
              role="status"
              className="mt-5 rounded-lg border border-primary/30 bg-primary/10 p-4 text-sm"
            >
              {notice}
            </div>
          )}
        </section>

        {order && (
          <section className="mt-8 space-y-5" aria-live="polite">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-lg sm:p-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Código de seguimiento
                  </p>
                  <p className="mt-2 break-all font-mono text-lg font-bold tracking-wider">
                    {order.trackingCode}
                  </p>
                </div>
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  {statusLabels[order.status] ?? order.status}
                </span>
              </div>

              <div className="my-6 border-t border-border" />

              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Smartphone className="h-5 w-5 text-primary" />
                Información del dispositivo
              </h2>
              <dl className="mt-5 grid gap-5 sm:grid-cols-2">
                <div className="rounded-xl bg-muted/40 p-4">
                  <dt className="text-sm text-muted-foreground">Modelo</dt>
                  <dd className="mt-1 font-semibold">{order.deviceModel}</dd>
                </div>
                <div className="rounded-xl bg-muted/40 p-4">
                  <dt className="text-sm text-muted-foreground">Color</dt>
                  <dd className="mt-1 font-semibold">{order.deviceColor || "No especificado"}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-sm text-muted-foreground">Avería comunicada</dt>
                  <dd className="mt-2 whitespace-pre-wrap leading-relaxed">{order.issueDescription}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Fecha de solicitud</dt>
                  <dd className="mt-1 text-sm font-medium">{formatDate(order.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Última actualización</dt>
                  <dd className="mt-1 text-sm font-medium">{formatDate(order.updatedAt)}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-lg sm:p-7">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <CreditCard className="h-5 w-5 text-primary" />
                Presupuesto y pago
              </h2>

              {order.quoteStatus === "none" ? (
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  El servicio técnico todavía está revisando tu solicitud. El
                  presupuesto aparecerá aquí cuando esté disponible.
                </p>
              ) : (
                <>
                  {order.quoteAmount != null && (
                    <p className="mt-4 text-3xl font-extrabold tracking-tight text-primary">
                      {formatAmount(order.quoteAmount, order.quoteCurrency)}
                    </p>
                  )}

                  <p className="mt-2 text-sm text-muted-foreground">
                    {order.quoteStatus === "pending"
                      ? "Tu presupuesto está pendiente de respuesta."
                      : order.quoteStatus === "approved"
                        ? "Has aprobado el presupuesto."
                        : order.quoteStatus === "rejected"
                          ? "Has rechazado el presupuesto."
                          : "El presupuesto ha sido enviado por el servicio técnico."}
                  </p>

                  {order.quoteStatus === "pending" && (
                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        disabled={responding}
                        onClick={() => handleQuoteResponse("approved")}
                        className="rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
                      >
                        {responding ? "Registrando..." : "Aprobar presupuesto"}
                      </button>
                      <button
                        type="button"
                        disabled={responding}
                        onClick={() => handleQuoteResponse("rejected")}
                        className="rounded-lg border border-destructive/50 px-5 py-3 font-semibold text-destructive transition hover:bg-destructive/10 disabled:opacity-60"
                      >
                        Rechazar presupuesto
                      </button>
                    </div>
                  )}
                </>
              )}

              <div className="mt-6 border-t border-border pt-5">
                <p className="text-sm text-muted-foreground">Estado del pago</p>
                <p className="mt-1 font-semibold">
                  {order.paymentStatus === "paid"
                    ? "Pago registrado"
                    : order.paymentStatus === "pending"
                      ? "Pago pendiente"
                      : "Consulta el estado con el servicio técnico"}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-lg sm:p-7">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <History className="h-5 w-5 text-primary" />
                Historial de seguimiento
              </h2>
              {result.events.length > 0 ? (
                <ol className="mt-6 space-y-5">
                  {result.events.map((item, index) => (
                    <li key={`${item.status}-${index}`} className="flex gap-4">
                      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary">
                        <Clock3 className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1 border-b border-border pb-4 last:border-0">
                        <p className="font-semibold">
                          {statusLabels[item.status] ?? item.status}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {formatDate(item.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">
                  Todavía no hay actualizaciones en el historial.
                </p>
              )}
            </div>
          </section>
        )}

        <footer className="mt-10 flex flex-col items-center gap-3 border-t border-border pt-7 text-center text-sm text-muted-foreground">
          <EmeLogo className="text-xl" />
          <p className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Tu reparación, siempre bajo seguimiento.
          </p>
          <p>© {new Date().getFullYear()} EME FIX. Todos los derechos reservados.</p>
        </footer>
      </div>
    </main>
  )
}
