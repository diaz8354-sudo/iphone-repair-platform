
"use client"

import type React from "react"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createOrder } from "@/app/actions/orders"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import { CheckCircle2, Copy, Plus } from "lucide-react"

export function NewOrderDialog() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [trackingCode, setTrackingCode] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      try {
        const order = await createOrder(formData)

        if (!order.trackingCode) {
          toast.error(
            "La solicitud se creó, pero no se recibió el código de seguimiento."
          )
          setOpen(false)
          router.refresh()
          return
        }

        setTrackingCode(order.trackingCode)
        toast.success("Solicitud creada correctamente.")
        router.refresh()
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : "No se pudo enviar la solicitud."
        )
      }
    })
  }

  async function handleCopyCode() {
    if (!trackingCode) return

    try {
      await navigator.clipboard.writeText(trackingCode)
      toast.success("Código copiado al portapapeles.")
    } catch {
      toast.error("No se pudo copiar. Selecciona y copia el código manualmente.")
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)

    if (!nextOpen) {
      setTrackingCode(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button className="gap-2 font-semibold" />}>
        <Plus className="h-4 w-4" />
        Nueva solicitud
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {trackingCode ? (
          <>
            <DialogHeader>
              <div className="mb-2 flex justify-center">
                <CheckCircle2 className="h-12 w-12 text-green-600" />
              </div>

              <DialogTitle className="text-center">
                ¡Solicitud creada correctamente!
              </DialogTitle>

              <DialogDescription className="text-center">
                Hemos registrado tu solicitud de reparación. Guarda este
                código para consultar su estado cuando quieras.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="rounded-xl border border-border bg-muted/40 p-4">
                <p className="mb-2 text-center text-sm text-muted-foreground">
                  Tu código de seguimiento
                </p>

                <p className="break-all text-center font-mono text-xl font-bold tracking-wider">
                  {trackingCode}
                </p>

                <Button
                  type="button"
                  variant="outline"
                  className="mt-4 w-full gap-2"
                  onClick={handleCopyCode}
                >
                  <Copy className="h-4 w-4" />
                  Copiar código
                </Button>
              </div>

              <Button asChild className="w-full font-semibold">
                <Link href="/seguimiento" onClick={() => setOpen(false)}>
                  Consultar seguimiento
                </Link>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => handleOpenChange(false)}
              >
                Cerrar
              </Button>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Solicitar reparación</DialogTitle>
              <DialogDescription>
                Cuéntanos sobre tu iPhone y el problema. Te enviaremos un
                presupuesto.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="deviceModel">Modelo de iPhone *</Label>
                  <Input
                    id="deviceModel"
                    name="deviceModel"
                    required
                    placeholder="iPhone 13 Pro"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="deviceColor">Color</Label>
                  <Input
                    id="deviceColor"
                    name="deviceColor"
                    placeholder="Grafito"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="imei">IMEI</Label>
                  <Input
                    id="imei"
                    name="imei"
                    placeholder="Opcional"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="customerPhone">
                    Teléfono de contacto
                  </Label>
                  <Input
                    id="customerPhone"
                    name="customerPhone"
                    type="tel"
                    placeholder="Teléfono de contacto"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="passcode">
                  Código de desbloqueo (opcional)
                </Label>
                <Input
                  id="passcode"
                  name="passcode"
                  type="password"
                  autoComplete="off"
                  placeholder="Solo si es estrictamente necesario"
                />
                <p className="text-xs text-muted-foreground">
                  Por seguridad, evita compartir tu código de desbloqueo
                  salvo que sea imprescindible.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="issueDescription">
                  ¿Qué le pasa al equipo? *
                </Label>
                <Textarea
                  id="issueDescription"
                  name="issueDescription"
                  required
                  rows={4}
                  placeholder="Ej.: La pantalla no responde al tacto y tiene una fisura."
                />
              </div>

              <DialogFooter>
                <Button
                  type="submit"
                  disabled={isPending}
                  className="w-full font-semibold sm:w-auto"
                >
                  {isPending ? "Enviando..." : "Enviar solicitud"}
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
