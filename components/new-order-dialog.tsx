"use client"

import type React from "react"

import { useState, useTransition } from "react"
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
import { Plus } from "lucide-react"

export function NewOrderDialog() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      try {
        await createOrder(formData)
        toast.success("Solicitud enviada. Pronto recibirás un presupuesto.")
        setOpen(false)
        router.refresh()
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "No se pudo enviar la solicitud")
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
  render={
    <Button className="gap-2 font-semibold" />
  }
>
  <Plus className="h-4 w-4" />
  Nueva solicitud
</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Solicitar reparación</DialogTitle>
          <DialogDescription>
            Contanos sobre tu iPhone y el problema. Te enviaremos un presupuesto.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="deviceModel">Modelo de iPhone *</Label>
              <Input id="deviceModel" name="deviceModel" required placeholder="iPhone 13 Pro" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="deviceColor">Color</Label>
              <Input id="deviceColor" name="deviceColor" placeholder="Grafito" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="imei">IMEI</Label>
              <Input id="imei" name="imei" placeholder="Opcional" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="customerPhone">Teléfono de contacto</Label>
              <Input id="customerPhone" name="customerPhone" type="tel" placeholder="+54 9 11 ..." />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="passcode">Código de desbloqueo</Label>
            <Input id="passcode" name="passcode" placeholder="Opcional — para probar el equipo" />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="issueDescription">¿Qué le pasa al equipo? *</Label>
            <Textarea
              id="issueDescription"
              name="issueDescription"
              required
              rows={4}
              placeholder="Ej: La pantalla no responde al tacto y tiene una fisura en la esquina superior."
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isPending} className="w-full font-semibold sm:w-auto">
              {isPending ? "Enviando..." : "Enviar solicitud"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
