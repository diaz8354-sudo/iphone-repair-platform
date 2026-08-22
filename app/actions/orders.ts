"use server"

import { db } from "@/lib/db"
import { repairOrder, orderEvent } from "@/lib/db/schema"
import { getSessionUser, requireUserId, requireTechnician } from "@/lib/session"
import { and, desc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export type OrderStatus =
  | "requested"
  | "quoted"
  | "in_progress"
  | "completed"
  | "delivered"
  | "cancelled"

// ---------------- Client actions ----------------

export async function createOrder(formData: FormData) {
  const user = await getSessionUser()
  if (!user) throw new Error("Unauthorized")

  const deviceModel = String(formData.get("deviceModel") ?? "").trim()
  const issueDescription = String(formData.get("issueDescription") ?? "").trim()
  const deviceColor = String(formData.get("deviceColor") ?? "").trim()
  const imei = String(formData.get("imei") ?? "").trim()
  const passcode = String(formData.get("passcode") ?? "").trim()
  const customerPhone = String(formData.get("customerPhone") ?? "").trim()

  if (!deviceModel) throw new Error("El modelo del equipo es obligatorio")
  if (!issueDescription) throw new Error("Describí el problema del equipo")

  const [order] = await db
    .insert(repairOrder)
    .values({
      userId: user.id,
      customerName: user.name,
      customerPhone: customerPhone || user.phone || null,
      deviceModel,
      deviceColor: deviceColor || null,
      imei: imei || null,
      passcode: passcode || null,
      issueDescription,
      status: "requested",
      quoteStatus: "none",
    })
    .returning()

  await db.insert(orderEvent).values({
    orderId: order.id,
    status: "requested",
    message: "Solicitud de reparación recibida.",
  })

  revalidatePath("/dashboard")
  return order
}

export async function getMyOrders() {
  const userId = await requireUserId()
  return db
    .select()
    .from(repairOrder)
    .where(eq(repairOrder.userId, userId))
    .orderBy(desc(repairOrder.createdAt))
}

export async function getMyOrder(id: number) {
  const userId = await requireUserId()
  const [order] = await db
    .select()
    .from(repairOrder)
    .where(and(eq(repairOrder.id, id), eq(repairOrder.userId, userId)))
  if (!order) return null
  const events = await db
    .select()
    .from(orderEvent)
    .where(eq(orderEvent.orderId, id))
    .orderBy(desc(orderEvent.createdAt))
  return { order, events }
}

export async function respondToQuote(id: number, decision: "approved" | "rejected") {
  const userId = await requireUserId()
  const [order] = await db
    .select()
    .from(repairOrder)
    .where(and(eq(repairOrder.id, id), eq(repairOrder.userId, userId)))
  if (!order) throw new Error("Pedido no encontrado")
  if (order.quoteStatus !== "pending") throw new Error("No hay presupuesto pendiente")

  const newStatus = decision === "approved" ? "in_progress" : "cancelled"

  await db
    .update(repairOrder)
    .set({ quoteStatus: decision, status: newStatus, updatedAt: new Date() })
    .where(and(eq(repairOrder.id, id), eq(repairOrder.userId, userId)))

  await db.insert(orderEvent).values({
    orderId: id,
    status: newStatus,
    message:
      decision === "approved"
        ? "El cliente aprobó el presupuesto. Reparación en curso."
        : "El cliente rechazó el presupuesto. Pedido cancelado.",
  })

  revalidatePath("/dashboard")
  revalidatePath(`/dashboard/orders/${id}`)
}

// ---------------- Technician actions ----------------

export async function getAllOrders() {
  await requireTechnician()
  return db.select().from(repairOrder).orderBy(desc(repairOrder.createdAt))
}

export async function getOrderForTechnician(id: number) {
  await requireTechnician()
  const [order] = await db.select().from(repairOrder).where(eq(repairOrder.id, id))
  if (!order) return null
  const events = await db
    .select()
    .from(orderEvent)
    .where(eq(orderEvent.orderId, id))
    .orderBy(desc(orderEvent.createdAt))
  return { order, events }
}

export async function sendQuote(id: number, formData: FormData) {
  await requireTechnician()
  const amount = Number(formData.get("quoteAmount"))
  const quoteNotes = String(formData.get("quoteNotes") ?? "").trim()

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Ingresá un monto de presupuesto válido")
  }

  await db
    .update(repairOrder)
    .set({
      quoteAmount: Math.round(amount),
      quoteNotes: quoteNotes || null,
      quoteStatus: "pending",
      status: "quoted",
      updatedAt: new Date(),
    })
    .where(eq(repairOrder.id, id))

  await db.insert(orderEvent).values({
    orderId: id,
    status: "quoted",
    message: `Presupuesto enviado: $${Math.round(amount).toLocaleString("es-AR")}.`,
  })

  revalidatePath("/tecnico")
  revalidatePath(`/tecnico/orders/${id}`)
}

export async function updateOrderStatus(id: number, status: OrderStatus, message?: string) {
  await requireTechnician()

  await db
    .update(repairOrder)
    .set({ status, updatedAt: new Date() })
    .where(eq(repairOrder.id, id))

  await db.insert(orderEvent).values({
    orderId: id,
    status,
    message: message?.trim() || null,
  })

  revalidatePath("/tecnico")
  revalidatePath(`/tecnico/orders/${id}`)
}

export async function updateDeviceData(id: number, formData: FormData) {
  await requireTechnician()

  const deviceModel = String(formData.get("deviceModel") ?? "").trim()
  const deviceColor = String(formData.get("deviceColor") ?? "").trim()
  const imei = String(formData.get("imei") ?? "").trim()
  const passcode = String(formData.get("passcode") ?? "").trim()
  const technicianNotes = String(formData.get("technicianNotes") ?? "").trim()

  if (!deviceModel) throw new Error("El modelo del equipo es obligatorio")

  await db
    .update(repairOrder)
    .set({
      deviceModel,
      deviceColor: deviceColor || null,
      imei: imei || null,
      passcode: passcode || null,
      technicianNotes: technicianNotes || null,
      updatedAt: new Date(),
    })
    .where(eq(repairOrder.id, id))

  revalidatePath("/tecnico")
  revalidatePath(`/tecnico/orders/${id}`)
}
