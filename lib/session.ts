import { auth } from "@/lib/auth"
import { headers } from "next/headers"

export type SessionUser = {
  id: string
  name: string
  email: string
  role: string
  phone?: string | null
}

/**
 * Returns the current session user, or null if not authenticated.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return null
  const u = session.user as typeof session.user & { role?: string; phone?: string | null }
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role ?? "client",
    phone: u.phone ?? null,
  }
}

/**
 * Returns the current user id, throwing if unauthenticated.
 * Every action that touches user data must scope by this id.
 */
export async function requireUserId(): Promise<string> {
  const user = await getSessionUser()
  if (!user) throw new Error("Unauthorized")
  return user.id
}

/**
 * Ensures the current user is a technician, throwing otherwise.
 */
export async function requireTechnician(): Promise<SessionUser> {
  const user = await getSessionUser()
  if (!user) throw new Error("Unauthorized")
  if (user.role !== "technician") throw new Error("Forbidden")
  return user
}
