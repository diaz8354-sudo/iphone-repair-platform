import {
  pgTable,
  text,
  timestamp,
  boolean,
  serial,
  integer,
} from "drizzle-orm/pg-core"

// --- Better Auth required tables -------------------------------------------
// Column names are camelCase to match Better Auth's defaults. Do not rename.

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),

  // "client" or "technician" — controls which panel the user sees.
  role: text("role").notNull().default("client"),

  phone: text("phone"),

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),

  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
})

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),

  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),

  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
})

// --- App tables ------------------------------------------------------------

// Repair orders.
// userId is optional because occasional customers do not have an account.

export const repairOrder = pgTable("repair_order", {
  id: serial("id").primaryKey(),

  // Registered client owner.
  // Null for occasional customers without an account.
  userId: text("userId").references(() => user.id, {
    onDelete: "cascade",
  }),

  // Public tracking code.
  // Used by customers without an account to check their repair.
  trackingCode: text("trackingCode").unique(),

  // Denormalized client contact info so the technician can see it easily.
  customerName: text("customerName").notNull(),
  customerPhone: text("customerPhone"),

  // Device data
  deviceModel: text("deviceModel").notNull(),
  deviceColor: text("deviceColor"),
  imei: text("imei"),
  passcode: text("passcode"),

  // Problem reported by the client
  issueDescription: text("issueDescription").notNull(),

  // Workflow status:
  // requested   -> awaiting quote
  // quoted      -> technician sent a price, awaiting client decision
  // in_progress -> technician working on it
  // completed   -> repair done, ready for pickup
  // delivered   -> handed back to client
  // cancelled   -> order cancelled
  status: text("status").notNull().default("requested"),

  // Quote details
  quoteAmount: integer("quote_amount"),
  quoteCurrency: text("quote_currency").default("ARS").notNull(),
  quoteNotes: text("quote_notes"),
  quoteStatus: text("quote_status").default("none").notNull(),

  // Payment
  paymentStatus: text("payment_status").default("pending").notNull(),
  paidAt: timestamp("paid_at"),

  // Internal technician notes / diagnosis
  technicianNotes: text("technicianNotes"),

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

// Timeline of status changes and messages for an order.
export const orderEvent = pgTable("order_event", {
  id: serial("id").primaryKey(),

  orderId: integer("orderId")
    .notNull()
    .references(() => repairOrder.id, { onDelete: "cascade" }),

  status: text("status").notNull(),
  message: text("message"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})
