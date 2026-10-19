
"use server"

import { randomBytes } from "node:crypto"
import { db } from "@/lib/db"
import { repairOrder, orderEvent } from "@/lib/db/schema"
import {
  getSessionUser,
  requireUserId,
  requireTechnician,
} from "@/lib/session"
import { and, desc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export type OrderStatus =
  | "requested"
  | "quoted"
  | "in_progress"
  | "completed"
  | "delivered"
  | "cancelled"

// ---------------- Helpers ----------------

function generateTrackingCode(): string {
  return randomBytes(9).toString("hex").toUpperCase()
}

function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false
  }

  const candidate = error as {
    code?: unknown
    cause?: { code?: unknown }
  }

  return (
    candidate.code === "23505" ||
    candidate.cause?.code === "23505"
  )
}

// ---------------- Client actions ----------------

export async function createOrder(formData: FormData) {
  const user = await getSessionUser()

  if (!user) {
    throw new Error("Unauthorized")
  }

  const deviceModel = String(
    formData.get("deviceModel") ?? ""
  ).trim()

  const issueDescription = String(
    formData.get("issueDescription") ?? ""
  ).trim()

  const deviceColor = String(
    formData.get("deviceColor") ?? ""
  ).trim()

  const imei = String(
    formData.get("imei") ?? ""
  ).trim()

  const passcode = String(
    formData.get("passcode") ?? ""
  ).trim()

  const customerPhone = String(
    formData.get("customerPhone") ?? ""
  ).trim()

  if (!deviceModel) {
    throw new Error("El modelo del equipo es obligatorio")
  }

  if (!issueDescription) {
    throw new Error("Describí el problema del equipo")
  }

  let order: typeof repairOrder.$inferSelect | undefined

  // Reintentar únicamente si se produce una colisión de código único.
  for (let attempt = 0; attempt < 3; attempt++) {
    const trackingCode = generateTrackingCode()

    try {
      const [createdOrder] = await db
        .insert(repairOrder)
        .values({
          userId: user.id,
          trackingCode,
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

      order = createdOrder
      break
    } catch (error) {
      if (!isUniqueViolation(error) || attempt === 2) {
        throw error
      }
    }
  }

  if (!order) {
    throw new Error(
      "No se pudo generar la reparación. Intentá nuevamente."
    )
  }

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
    .where(
      and(
        eq(repairOrder.id, id),
        eq(repairOrder.userId, userId)
      )
    )

  if (!order) {
    return null
  }

  const events = await db
    .select()
    .from(orderEvent)
    .where(eq(orderEvent.orderId, id))
    .orderBy(desc(orderEvent.createdAt))

  return { order, events }
}

export async function respondToQuote(
  id: number,
  decision: "approved" | "rejected"
) {
  const userId = await requireUserId()

  if (decision !== "approved" && decision !== "rejected") {
    throw new Error("Decisión de presupuesto no válida")
  }

  const [order] = await db
    .select()
    .from(repairOrder)
    .where(
      and(
        eq(repairOrder.id, id),
        eq(repairOrder.userId, userId)
      )
    )

  if (!order) {
    throw new Error("Pedido no encontrado")
  }

  if (order.quoteStatus !== "pending") {
    throw new Error("No hay presupuesto pendiente")
  }

  const newStatus =
    decision === "approved"
      ? "in_progress"
      : "cancelled"

  await db
    .update(repairOrder)
    .set({
      quoteStatus: decision,
      status: newStatus,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(repairOrder.id, id),
        eq(repairOrder.userId, userId)
      )
    )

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

  return db
    .select()
    .from(repairOrder)
    .orderBy(desc(repairOrder.createdAt))
}

export async function getOrderForTechnician(id: number) {
  await requireTechnician()

  const [order] = await db
    .select()
    .from(repairOrder)
    .where(eq(repairOrder.id, id))

  if (!order) {
    return null
  }

  const events = await db
    .select()
    .from(orderEvent)
    .where(eq(orderEvent.orderId, id))
    .orderBy(desc(orderEvent.createdAt))

  return { order, events }
}

export async function sendQuote(
  id: number,
  formData: FormData
) {
  await requireTechnician()

  const amount = Number(formData.get("quoteAmount"))

  const quoteCurrency = String(
    formData.get("quoteCurrency") ?? "ARS"
  ).trim()

  const quoteNotes = String(
    formData.get("quoteNotes") ?? ""
  ).trim()

  if (quoteCurrency !== "ARS" && quoteCurrency !== "USD") {
    throw new Error("Moneda de presupuesto no válida")
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Ingresá un monto de presupuesto válido")
  }

  const [existingOrder] = await db
    .select({ id: repairOrder.id })
    .from(repairOrder)
    .where(eq(repairOrder.id, id))
    .limit(1)

  if (!existingOrder) {
    throw new Error("Pedido no encontrado")
  }

  const roundedAmount = Math.round(amount)

  await db
    .update(repairOrder)
    .set({
      quoteAmount: roundedAmount,
      quoteCurrency,
      quoteNotes: quoteNotes || null,
      quoteStatus: "pending",
      status: "quoted",
      updatedAt: new Date(),
    })
    .where(eq(repairOrder.id, id))

  await db.insert(orderEvent).values({
    orderId: id,
    status: "quoted",
    message: `Presupuesto enviado: ${
      quoteCurrency === "USD" ? "US$" : "$"
    }${roundedAmount.toLocaleString("es-AR")}.`,
  })

  revalidatePath("/tecnico")
  revalidatePath(`/tecnico/orders/${id}`)
  revalidatePath("/dashboard")
  revalidatePath(`/dashboard/orders/${id}`)
  revalidatePath("/seguimiento")
}

export async function updateOrderStatus(
  id: number,
  status: OrderStatus,
  message?: string
) {
  await requireTechnician()

  const validStatuses: OrderStatus[] = [
    "requested",
    "quoted",
    "in_progress",
    "completed",
    "delivered",
    "cancelled",
  ]

  if (!validStatuses.includes(status)) {
    throw new Error("Estado de reparación no válido")
  }

  const [existingOrder] = await db
    .select({ id: repairOrder.id })
    .from(repairOrder)
    .where(eq(repairOrder.id, id))
    .limit(1)

  if (!existingOrder) {
    throw new Error("Pedido no encontrado")
  }

  await db
    .update(repairOrder)
    .set({
      status,
      updatedAt: new Date(),
    })
    .where(eq(repairOrder.id, id))

  await db.insert(orderEvent).values({
    orderId: id,
    status,
    message: message?.trim() || null,
  })

  revalidatePath("/tecnico")
  revalidatePath(`/tecnico/orders/${id}`)
  revalidatePath("/dashboard")
  revalidatePath(`/dashboard/orders/${id}`)
  revalidatePath("/seguimiento")
}

export async function updateDeviceData(
  id: number,
  formData: FormData
) {
  await requireTechnician()

  const deviceModel = String(
    formData.get("deviceModel") ?? ""
  ).trim()

  const deviceColor = String(
    formData.get("deviceColor") ?? ""
  ).trim()

  const imei = String(
    formData.get("imei") ?? ""
  ).trim()

  const passcode = String(
    formData.get("passcode") ?? ""
  ).trim()

  const technicianNotes = String(
    formData.get("technicianNotes") ?? ""
  ).trim()

  if (!deviceModel) {
    throw new Error("El modelo del equipo es obligatorio")
  }

  const [existingOrder] = await db
    .select({ id: repairOrder.id })
    .from(repairOrder)
    .where(eq(repairOrder.id, id))
    .limit(1)

  if (!existingOrder) {
    throw new Error("Pedido no encontrado")
  }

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
  revalidatePath("/seguimiento")
}

// ---------------- Payment actions ----------------

export async function markOrderAsPaid(id: number) {
  await requireTechnician()

  const [order] = await db
    .select()
    .from(repairOrder)
    .where(eq(repairOrder.id, id))

  if (!order) {
    throw new Error("Pedido no encontrado")
  }

  if (order.paymentStatus === "paid") {
    throw new Error("Esta reparación ya está marcada como pagada")
  }

  await db
    .update(repairOrder)
    .set({
      paymentStatus: "paid",
      paidAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(repairOrder.id, id))

  await db.insert(orderEvent).values({
    orderId: id,
    status: order.status,
    message: `Pago registrado por ${
      order.quoteCurrency === "USD" ? "US$" : "$"
    }${order.quoteAmount ?? 0}.`,
  })

  revalidatePath("/tecnico")
  revalidatePath(`/tecnico/orders/${id}`)
  revalidatePath("/dashboard")
  revalidatePath(`/dashboard/orders/${id}`)
  revalidatePath("/seguimiento")
}

// ---------------- Public tracking ----------------

export async function getPublicOrderByTrackingCode(
  inputCode: string
) {
  if (typeof inputCode !== "string") {
    return null
  }

  const trackingCode = inputCode.trim().toUpperCase()

  if (!/^[A-F0-9]{18}$/.test(trackingCode)) {
    return null
  }

  const [order] = await db
    .select({
      id: repairOrder.id,
      trackingCode: repairOrder.trackingCode,
      deviceModel: repairOrder.deviceModel,
      deviceColor: repairOrder.deviceColor,
      issueDescription: repairOrder.issueDescription,
      status: repairOrder.status,
      quoteAmount: repairOrder.quoteAmount,
      quoteCurrency: repairOrder.quoteCurrency,
      quoteStatus: repairOrder.quoteStatus,
      paymentStatus: repairOrder.paymentStatus,
      createdAt: repairOrder.createdAt,
      updatedAt: repairOrder.updatedAt,
    })
    .from(repairOrder)
    .where(eq(repairOrder.trackingCode, trackingCode))
    .limit(1)

  if (!order) {
    return null
  }

  const events = await db
    .select({
      status: orderEvent.status,
      createdAt: orderEvent.createdAt,
    })
    .from(orderEvent)
    .where(eq(orderEvent.orderId, order.id))
    .orderBy(desc(orderEvent.createdAt))

  // No exponer el identificador interno de la base de datos.
  const { id: _internalId, ...publicOrder } = order

  return {
    order: publicOrder,
    events,
  }
}

export async function respondToPublicQuote(
  inputCode: string,
  decision: "approved" | "rejected"
) {
  if (typeof inputCode !== "string") {
    throw new Error("Código de seguimiento no válido")
  }

  if (decision !== "approved" && decision !== "rejected") {
    throw new Error("Decisión de presupuesto no válida")
  }

  const trackingCode = inputCode.trim().toUpperCase()

  if (!/^[A-F0-9]{18}$/.test(trackingCode)) {
    throw new Error("Código de seguimiento no válido")
  }

  const newStatus =
    decision === "approved" ? "in_progress" : "cancelled"

  const updatedOrders = await db
    .update(repairOrder)
    .set({
      quoteStatus: decision,
      status: newStatus,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(repairOrder.trackingCode, trackingCode),
        eq(repairOrder.quoteStatus, "pending")
      )
    )
    .returning({ id: repairOrder.id })

  const updatedOrder = updatedOrders[0]

  if (!updatedOrder) {
    throw new Error(
      "No se encontró un presupuesto pendiente. Es posible que ya se haya respondido."
    )
  }

  await db.insert(orderEvent).values({
    orderId: updatedOrder.id,
    status: newStatus,
    message:
      decision === "approved"
        ? "El cliente aprobó el presupuesto. Reparación en curso."
        : "El cliente rechazó el presupuesto. Pedido cancelado.",
  })

  revalidatePath("/seguimiento")
  revalidatePath("/tecnico")

  return { success: true, status: newStatus }
}
