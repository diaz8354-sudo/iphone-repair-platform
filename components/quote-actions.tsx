"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { respondToQuote } from "@/app/actions/orders"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Check, X } from "lucide-react"

export function QuoteActions({ orderId }: { orderId: number }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function respond(decision: "approved" | "rejected") {
    startTransition(async () => {
      try {
        await respondToQuote(orderId, decision)
        toast.success(
          decision === "approved"
            ? "Presupuesto aprobado. ¡Empezamos la reparación!"
            : "Presupuesto rechazado.",
        )
        router.refresh()
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "No se pudo procesar")
      }
    })
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Button
        onClick={() => respond("approved")}
        disabled={isPending}
        className="flex-1 gap-2 font-semibold"
      >
        <Check className="h-4 w-4" />
        Aprobar presupuesto
      </Button>
      <Button
        onClick={() => respond("rejected")}
        disabled={isPending}
        variant="outline"
        className="flex-1 gap-2 bg-transparent font-semibold"
      >
        <X className="h-4 w-4" />
        Rechazar
      </Button>
    </div>
  )
}
